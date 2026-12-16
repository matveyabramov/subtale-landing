"""Export the reviewed public files from HEAD into a new directory."""

import argparse
import posixpath
import re
import subprocess
from html.parser import HTMLParser
from pathlib import Path


FILES = frozenset("""
index.html
privacy/index.html
consent/index.html
analytics-consent/index.html
legal.css
foundation.css
cinema.css
product.css
brand.css
motion/analytics.js
motion/brand.js
motion/cinema.js
motion/cookies.js
motion/product.js
motion/recap.js
motion/scene.js
motion/scroll.js
motion/shared.js
motion/waitlist.js
motion/waitlist-submit.js
assets/graphics/faq-question.svg
assets/graphics/footer-wordmark.svg
assets/graphics/scene-foil.svg
assets/graphics/scratch-coin.svg
assets/local/hero-bad-sisters.jpg
assets/local/hero-coda.jpg
assets/local/hero-fly-me-to-the-moon.jpg
assets/local/hero-pachinko.jpg
assets/local/hero-severance.jpg
assets/local/hero-shrinking.jpg
assets/local/hero-ted-lasso.jpg
assets/local/hero-the-studio.jpg
assets/local/hse-logo.png
assets/local/lifestyle-evening.png
wireframe/fonts/Inter-variable.ttf
wireframe/fonts/OFL.txt
""".split())

API = "api/waitlist.php"
PRIVATE = frozenset({"waitlist-app/storage.php", "waitlist-app/notifications.php",
                     "waitlist-app/worker.php"})


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.urls = set()

    def handle_starttag(self, tag, attrs):
        for attr, value in attrs:
            if attr in ("src", "href", "poster", "data-src") and value:
                if not value.startswith(("#", "data:")):
                    self.urls.add(value)
            if attr == "srcset":
                self.urls.update(item.split()[0] for item in value.split(","))


def verify(site, preview=False):
    required = {"index.html", "wireframe/fonts/OFL.txt"}
    for name in FILES:
        path = site / name
        if path.suffix == ".html":
            source = path.read_text()
            if name != "index.html" and not preview and ('class="draft"' in source or '[' in source):
                raise SystemExit(f"Unapproved legal document: {name}")
            page = Page()
            page.feed(source)
            for url in page.urls:
                if url.startswith("mailto:") or (name in {"privacy/index.html", "analytics-consent/index.html"} and url in {
                    "https://yandex.ru/legal/confidential/",
                    "https://yandex.ru/legal/metrica_termsofuse/ru/",
                    "https://yandex.ru/support/metrica/ru/general/cookie-usage",
                    "https://yandex.ru/support/metrica/ru/webvisor/requirements",
                }):
                    continue
                url = url.partition("#")[0]
                target = url + "index.html" if url.endswith("/") else url
                required.add(posixpath.normpath(posixpath.join(posixpath.dirname(name), target)))
        if path.suffix in (".html", ".css"):
            required.update(re.findall(r"""url\(\s*["']?([^"')\s]+)""", path.read_text()))
        if path.suffix == ".js":
            source = path.read_text()
            for url in re.findall(r"""\b(?:from|import)\s*\(?\s*["']([^"']+)""", source):
                required.add(str(Path(name).parent / url))
            if name == "motion/product.js":
                # still(name) builds URLs from collection and memory fixtures.
                names = re.findall(r'''(?:image:\s*|(?:old:|now:|previousRide =)\s*\[)"([^"]+)"''', source)
                required.update(f"assets/local/hero-{item}.jpg" for item in names)

    if required != FILES:
        raise SystemExit(f"Review manifest: missing {sorted(required - FILES)}, "
                         f"unused {sorted(FILES - required)}")


def package(site, backend=None):
    manifest = FILES | {API} | PRIVATE if backend else FILES
    entries = subprocess.check_output(["git", "ls-tree", "-r", "HEAD", "--", *sorted(manifest)])
    blobs = {}
    for line in entries.decode().splitlines():
        mode, kind, oid, name = line.split()
        if mode != "100644" or kind != "blob" or name not in manifest:
            raise SystemExit(f"Unexpected Git entry: {name}")
        blobs[name] = oid
    if manifest - blobs.keys():
        raise SystemExit(f"Missing in HEAD: {sorted(manifest - blobs.keys())}")

    site.mkdir()
    if backend:
        if site.resolve().is_relative_to(backend.resolve()) or backend.resolve().is_relative_to(site.resolve()):
            raise SystemExit("Private package must be separate from public files")
        backend.mkdir()
    for name, oid in blobs.items():
        data = subprocess.check_output(["git", "cat-file", "blob", oid])
        if not data or data.startswith(b"version https://git-lfs.github.com/spec/"):
            raise SystemExit(f"Invalid file: {name}")
        target = backend / Path(name).name if name in PRIVATE else site / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(data)
    verify(site)
    print(f"Verified {len(manifest)} files from HEAD")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("site", type=Path)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--backend", type=Path)
    mode.add_argument("--preview", action="store_true", help="Local frontend only, including working drafts")
    args = parser.parse_args()
    if args.preview:
        args.site.mkdir()
        for name in FILES:
            target = args.site / name
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(Path(name).read_bytes())
        verify(args.site, preview=True)
    else:
        package(args.site, args.backend)
