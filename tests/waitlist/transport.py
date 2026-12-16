"""Loopback-only HTTPS and SMTPS fixtures with a disposable TLS certificate."""
import email
import email.policy
import json
import socketserver
import ssl
import subprocess
import tempfile
import threading
from pathlib import Path
from urllib.parse import parse_qs

MESSAGE = 'Новая заявка на бета-тест SUBTALE. Всего заявок: 7.'
received = []


class Fixture(socketserver.StreamRequestHandler):
    def handle(self):
        def send(line):
            self.wfile.write(line.encode() + b'\r\n')

        def read():
            return self.rfile.readline().strip()

        if len(received) < 2:
            assert read().startswith(b'POST /bot1:fixture/sendMessage ')
            headers = {}
            while line := read():
                name, value = line.split(b': ', 1)
                headers[name.lower()] = value
            body = self.rfile.read(int(headers[b'content-length']))
            assert parse_qs(body.decode()) == {'chat_id': ['7'], 'text': [MESSAGE]}
            received.append('telegram')
            result = json.dumps({'ok': len(received) == 1}).encode()
            send(f'HTTP/1.1 200 OK\r\nConnection: close\r\nContent-Length: {len(result)}\r\n')
            self.wfile.write(result)
            return

        send('220 localhost')
        assert read().startswith(b'EHLO ')
        send('250-localhost\r\n250 AUTH PLAIN')
        auth = read()
        if auth == b'AUTH PLAIN':
            send('334 ')
            read()
        else:
            assert auth.startswith(b'AUTH PLAIN ')
        send('235 OK')
        assert read().startswith(b'MAIL FROM:<hello@subtale.ru>')
        send('250 OK')
        assert read() == b'RCPT TO:<hello@subtale.ru>'
        send('250 OK')
        assert read() == b'DATA'
        send('354 Ready')
        lines = []
        while (line := self.rfile.readline()) != b'.\r\n':
            assert line
            lines.append(line)
        mail = email.message_from_bytes(b''.join(lines), policy=email.policy.default)
        assert mail.get_content() == MESSAGE
        assert mail['To'].addresses[0].addr_spec == 'hello@subtale.ru'
        assert mail['From'].addresses[0].addr_spec == 'hello@subtale.ru'
        received.append('email')
        send('250 OK' if len(received) == 3 else '550 Rejected')
        if read() == b'QUIT':
            send('221 Bye')


with tempfile.TemporaryDirectory() as work, socketserver.TCPServer(('127.0.0.1', 0), Fixture) as server:
    crt, key = Path(work) / 'cert.pem', Path(work) / 'key.pem'
    subprocess.run(['openssl', 'req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1',
                    '-subj', '/CN=localhost', '-addext', 'subjectAltName=IP:127.0.0.1',
                    '-keyout', key, '-out', crt], check=True, stderr=subprocess.DEVNULL)
    context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    context.load_cert_chain(crt, key)
    server.socket = context.wrap_socket(server.socket, server_side=True)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    subprocess.run(['php', 'tests/waitlist/transport.php', crt, str(server.server_address[1])],
                   check=True, timeout=30)
    assert received == ['telegram', 'telegram', 'email', 'email']
    server.shutdown()
    print('PASS: HTTPS Telegram and SMTPS, exact messages, envelope, success and rejection')
