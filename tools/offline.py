"""Rebuild two self-contained, offline copies of the static site. Python 3.10+."""
from pathlib import Path
import re
root = Path(__file__).resolve().parents[1]
site = root / 'docs'
target = root / 'dist'
target.mkdir(exist_ok=True)
html = (site/'index.html').read_text(encoding='utf-8')
def embed(m):
    path = site/m[1]
    data = path.read_text(encoding='utf-8')
    tag = 'script' if path.suffix == '.js' else 'style'
    if f'</{tag}' in data.lower():
        raise ValueError(f'Invalid embedded {tag} in {path.name}')
    return f'<{tag}>\n{data}\n</{tag}>'
html = re.sub(r'<link rel="stylesheet" href="(assets/[a-z]+\.css)">', embed, html)
html = re.sub(r'<script src="(assets/[a-z]+\.js)"></script>', embed, html)
html = html.replace("script-src 'self'; style-src 'self'", "script-src 'unsafe-inline'; style-src 'unsafe-inline'")
if 'src="assets/' in html or 'href="assets/' in html:
    raise RuntimeError('New asset needs an offline embedding rule.')
for page, name in [('case', 'Portfolio'), ('tool','Lite')]:
    src = html.replace("let page=routePage(location.hash)", f"let page='{page}'")
    assert f"let page='{page}'" in src
    out = target / f'FlowDesk_{name}.html'
    out.write_text(src,encoding='utf-8')
    print(out.name)
