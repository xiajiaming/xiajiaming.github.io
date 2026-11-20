"""Check static links, release identity, contact links and translation bundle reproducibility."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]


class References(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
    def handle_starttag(self, tag, attrs):
        self.links.extend(v for k, v in attrs if k in {'href', 'src'} and v)


def main():
    pages = [ROOT/'index.html', *sorted((ROOT/'guides').glob('*.html'))]
    assert len(pages) == 37, 'Expected homepage and 36 guides'
    group = 'https://t.me/+jgZw-5DzVAw0YzJl'
    for page in pages:
        text = page.read_text(encoding='utf-8')
        assert group in text, f'Contact link missing: {page.name}'
        assert 'assets/contact-qr.png' in text, f'Contact QR missing: {page.name}'
        assert 'xjiaming644-del' not in text, f'Stale deployment owner: {page.name}'
        refs = References()
        refs.feed(text)
        for link in refs.links:
            parsed = urlsplit(link)
            if parsed.scheme or parsed.netloc or not parsed.path:
                continue
            target = ROOT/unquote(parsed.path).lstrip('/') if parsed.path.startswith('/') else page.parent/unquote(parsed.path)
            assert target.exists(), f'{page.name}: missing {link}'
    for name in ['15-roogoo-card', '17-plus']:
        assert 'https://wap.roogoo.store/register?inviteCode=t3ypef' in (ROOT/'guides'/f'{name}.html').read_text(encoding='utf-8')
    homepage = pages[0].read_text(encoding='utf-8')
    assert len(re.findall(r'class="card(?:\s|\")', homepage)) == 13
    assert 'https://github.com/xiajiaming/xiajiaming.github.io' in homepage
    subprocess.run([sys.executable, str(ROOT/'tools/i18n/build.py'), '--check'], check=True)
    print('PASS: 37 HTML pages, 13 featured cards, local links, QR and invitation links.')


if __name__ == '__main__':
    main()
