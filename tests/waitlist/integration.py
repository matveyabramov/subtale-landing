"""Run from repo root. Only a fresh, socket-only MySQL instance and loopback HTTP."""
import concurrent.futures
import contextlib
import json
import shutil
import socket
import subprocess as sp
import tempfile
import time
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import build_opener, ProxyHandler, Request


@contextlib.contextmanager
def process(command, log):
    with sp.Popen(command, stdout=log, stderr=log) as server:
        try:
            yield
        finally:
            if server.poll() is None:
                server.terminate()
                server.wait(timeout=15)


def wait_until(ready):
    for _ in range(150):
        if ready():
            return
        time.sleep(.1)
    raise RuntimeError("Local service unavailable")


def run(root, log):
    app = root / 'waitlist-app'
    public = root / 'public_html'
    private = root / 'private'
    private.mkdir(mode=0o700)
    shutil.copytree('waitlist-app', app)
    shutil.copytree('api', public / 'api')
    sock = root / 'db.sock'
    server = ['mysqld', '--no-defaults', '--skip-networking', '--mysqlx=OFF',
              f'--socket={sock}', f'--datadir={root}/db', f'--pid-file={root}/mysql.pid',
              '--secure-file-priv=NULL', '--skip-log-bin']
    mysql = ['--no-defaults', '--user=root', '--protocol=socket', f'--socket={sock}']

    def sql(statement):
        return sp.check_output(['mysql', *mysql, '-BN'], input=statement, text=True).strip()

    def configure(**changes):
        config = dict(dsn=f'mysql:unix_socket={sock};dbname=fixture;charset=utf8mb4',
                      user='root', password='', rate_secret='x' * 32, enabled=True,
                      consent_version='1.0', notifications=False)
        path = private / 'waitlist.json'
        path.write_text(json.dumps(config | changes))
        path.chmod(0o600)

    sp.run([*server, '--initialize-insecure'], stdout=log, stderr=log, check=True)
    with contextlib.ExitStack() as stack:
        stack.enter_context(process(server, log))
        wait_until(lambda: sock.exists() and sp.call(['mysqladmin', *mysql, 'ping'],
                                                     stdout=log, stderr=log) == 0)
        sql('CREATE DATABASE fixture; USE fixture; ' + (app / 'schema.sql').read_text())
        migration = (app / 'migrate-adult.sql').read_text()
        old = sp.check_output(['git', 'show', '0025495:waitlist-app/schema.sql'], text=True)
        sql('CREATE DATABASE legacy; USE legacy; ' + old)
        assert 'adult_confirmed' in sql('USE legacy; ' + migration)
        assert 'SKIPPED' in sql('USE legacy; ' + migration)
        sql('CREATE DATABASE occupied; USE occupied; ' + old +
            "INSERT INTO applications(name,email,created_at,consent_at,consent_version) "
            "VALUES ('Test','old@example.invalid',NOW(),NOW(),'test')")
        assert 'SKIPPED' in sql('USE occupied; ' + migration)
        assert sql('SELECT COUNT(*) FROM occupied.applications') == '1'
        urls = []
        for _ in range(2):
            with socket.socket() as listener:
                listener.bind(('127.0.0.1', 0))
                host = '127.0.0.1:' + str(listener.getsockname()[1])
            stack.enter_context(process(['php', '-S', host, '-t', public], log))
            wait_until(lambda: sp_socket(host))
            urls.append(f'http://{host}/api/waitlist.php')

        form = dict(name='Тест', email='Demo@example.invalid', social='@Test_001',
                    adult=True, consent=True, consentVersion='1.0', website='')

        def post(expected, body=None, origin='https://subtale.ru', mime='application/json', idx=0):
            if not isinstance(body, bytes):
                body = json.dumps(form if body is None else body).encode()
            request = Request(urls[idx], data=body, headers={'Origin': origin, 'Content-Type': mime})
            try:
                response = build_opener(ProxyHandler({})).open(request, timeout=8)
            except HTTPError as error:
                response = error
            with response:
                result = json.load(response)
                assert response.status == expected, (expected, response.status, result)
                assert response.headers['Cache-Control'] == 'no-store'
                assert list(result) == ['status']
                assert (result['status'] == 'received') == (expected == 200)
                return result['status']

        def query(statement):
            return sql('USE fixture; ' + statement)

        def reset_limit():
            query('DELETE FROM request_limits')

        assert post(503) == 'closed'
        configure(enabled=False)
        assert post(503) == 'closed'
        configure(enabled='true')
        post(503)
        configure(consent_version='1.1')
        post(503)
        configure()
        (private / 'waitlist.json').chmod(0o644)
        post(503)
        configure()
        post(403, origin='https://other.invalid')
        post(415, mime='text/plain')
        post(413, b'a' * 4097)
        assert query('SELECT COUNT(*) FROM request_limits') == '0'
        post(422, {k: v for k, v in form.items() if k != 'adult'})
        for change in [dict(adult=False), dict(adult=1), dict(adult='true'), dict(adult=None),
                       dict(consent=False), dict(consent=1), dict(consentVersion='stale'),
                       dict(website='spam'), dict(name=' '), dict(name=[]), dict(extra=1),
                       dict(email='', social=''), dict(email='bad'), dict(name='z' * 101),
                       dict(social='javascript:alert(1)'), dict(social='@bad\nname')]:
            reset_limit()
            post(422, form | change)
        reset_limit()
        for _ in range(5):
            post(422, b'{')
        post(429)
        assert query('SELECT COUNT(*) FROM applications') == '0'
        reset_limit()
        query('RENAME TABLE notifications TO interrupted')
        post(503)
        assert query('SELECT COUNT(*) FROM applications') == '0'
        query('RENAME TABLE interrupted TO notifications')
        with concurrent.futures.ThreadPoolExecutor(2) as pool:
            list(pool.map(lambda idx: post(200, idx=idx), range(2)))
        post(200, form | dict(social='https://t.me/test_001', email='demo@example.invalid'))
        post(200, form | dict(email='changed@example.invalid'))
        reset_limit()
        post(200, form | dict(social='@Other_001'))
        assert query('SELECT channel FROM notifications') == 'telegram'
        assert query('SELECT status, consent_version, adult_confirmed, consent_at = created_at FROM applications') == 'new\t1.0\t1\t1'
        configure(email_enabled=True)
        post(200, form | dict(email='', social='@Other_001'))
        assert query("SELECT COUNT(*) FROM notifications WHERE channel='email'") == '0'
        configure(email_enabled=True, smtp_password='fixture')
        post(200, form | dict(email='other@example.invalid', social=''))
        assert query('SELECT COUNT(*) FROM notifications') == '4'
        configure()
        query('UPDATE request_limits SET expires_at = UTC_TIMESTAMP()')
        sp.run(['php', app / 'worker.php'], check=True)
        assert query('SELECT COUNT(*) FROM request_limits') == '0'
        assert query('SELECT SUM(attempts) FROM notifications') == '0'
        sp.run(['php', 'tests/waitlist/dispatch.php', str(app)], check=True)
        dump = sp.check_output(['mysqldump', *mysql, '--single-transaction', '--no-tablespaces', 'fixture'])
        sql('CREATE DATABASE restored')
        sp.run(['mysql', *mysql, 'restored'], input=dump, check=True)
        assert sql('SELECT COUNT(*) FROM restored.applications') == '3'
        query((app / 'destruction-log.sql').read_text())
        erase = (app / 'erase.sql').read_text()
        target = "SET @target_id=(SELECT id FROM applications WHERE email='demo@example.invalid'); "
        query(target + "SET @reason='expired'; " + erase)
        assert query('SELECT COUNT(*) FROM destruction_log') == '0'
        query(target + "SET @reason='withdrawn'; " + erase)
        assert query('SELECT reason FROM destruction_log') == 'withdrawn'
        assert query('SELECT COUNT(*) FROM notifications') == '3'
        assert query('SELECT COUNT(*) FROM applications') == '2'
        query("UPDATE applications SET created_at=UTC_TIMESTAMP()-INTERVAL 12 MONTH WHERE email='other@example.invalid'")
        query(target.replace('demo@', 'other@') + "SET @reason='expired'; " + erase)
        assert query('SELECT COUNT(*) FROM applications') == '1'
        assert query('SELECT COUNT(*) FROM destruction_log') == '2'
        print('PASS: migration, age, retention, withdrawal, closed gate, validation, limit, rollback, concurrent retries, contacts, queue, restore, deletion')


def sp_socket(host):
    with socket.socket() as client:
        return client.connect_ex(('127.0.0.1', int(host.split(':')[1]))) == 0


with tempfile.TemporaryDirectory(dir='/tmp', prefix='m63-') as tmp:
    root = Path(tmp)
    with (root / 'test.log').open('w+') as log:
        try:
            run(root, log)
        except Exception:
            log.seek(0)
            print(log.read()[-2000:])
            raise
