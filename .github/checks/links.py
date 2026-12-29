"""Run from the checkout root. Only check files that will ship."""
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import urljoin, urlsplit
from urllib.request import Request, urlopen
from urllib.error import HTTPError
import xml.etree.ElementTree as ET

files = set(subprocess.check_output(['git', 'ls-files', '-z'], text=True).split('\0'))
errors, links, anchors = [], [], {}
external = set()


class Page(HTMLParser):
    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if 'id' in values:
            self.ids.append(values['id'])
        for attr in ('href', 'src'):
            if values.get(attr):
                links.append((self.path, values[attr]))


for path in sorted(files):
    if path.endswith('.html'):
        page = Page()
        page.ids, page.path = [], path
        page.feed(Path(path).read_text())
        anchors[path] = Counter(page.ids)
        for key, count in anchors[path].items():
            if count > 1:
                errors.append(f'{path} duplicates #{key}')
    if path.endswith(('.css', '.html')):
        for url in re.findall(r'''url\(\s*['"]?([^'")\s]+)''', Path(path).read_text()):
            if not url.startswith('#'):
                links.append((path, url))

for path, link in links:
    url = urlsplit(urljoin('/' + path, link))
    if url.scheme in ('http', 'https'):
        external.add(link)
    if url.scheme or url.netloc:
        continue
    dest = url.path.lstrip('/') + ('index.html' if url.path.endswith('/') else '')
    if dest not in files:
        errors.append(f'{path} points to missing file {dest}')
    elif url.fragment and dest in anchors and url.fragment not in anchors[dest]:
        errors.append(f'{path} points to missing anchor {link}')

home = Path('index.html').read_text()
profile = json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', home, re.S)[1])
canonical = re.search(r'<link rel="canonical" href="([^"]+)"', home)[1]
assert canonical == 'https://' + Path('CNAME').read_text().strip() + '/'
assert f'<meta property="og:url" content="{canonical}">' in home
assert profile['url'] == canonical and profile['mainEntity']['name'] == 'Eshan Garkhedkar'
assert canonical in [node.text for node in ET.parse('sitemap.xml').iterfind('.//{*}loc')]
assert canonical + 'sitemap.xml' in Path('robots.txt').read_text()
for key in ('og:image', 'twitter:image'):
    src = re.search(rf'(?:property|name)="{key}" content="([^"]+)"', home)[1]
    assert src.startswith(canonical) and src[len(canonical):] in files, src
if errors:
    sys.exit('\n'.join(errors))
print(f'Checked {len(anchors)} pages, {len(links)} references and search metadata.')


def probe(url):
    try:
        with urlopen(Request(url, headers={'User-Agent': 'PortfolioLinkCheck/1.0'}), timeout=12) as response:
            print(response.status, url)
    except HTTPError as exc:
        if exc.code in (404, 410):
            return f'{url} returned {exc.code}'
        print(f'::warning::Manual review for {url} (HTTP {exc.code})')
    except OSError as exc:
        print(f'::warning::Manual review for {url} ({exc})')


if '--external' in sys.argv:
    with ThreadPoolExecutor(max_workers=4) as pool:
        failed = [result for result in pool.map(probe, sorted(external)) if result]
    if failed:
        sys.exit('\n'.join(failed))
