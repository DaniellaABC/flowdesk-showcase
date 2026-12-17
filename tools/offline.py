"""Package the public edition as one offline HTML file (maintainers only)."""
from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]
site=root/'docs'
out=root/'dist'/'FlowDesk_Office.html'
out.parent.mkdir(exist_ok=True)
html=(site/'index.html').read_text(encoding='utf-8')
html=html.replace('  <script src="assets/email.js"></script>','')
html=re.sub(r'connect-src https://[a-z0-9]{20}\.supabase\.co;', "connect-src 'none';",html)
def inline(m):
    path=site/m[1]
    data=path.read_text(encoding='utf-8')
    tag='script' if path.suffix=='.js' else 'style'
    if f'</{tag}' in data.lower():
        raise ValueError(path.name)
    return f'<{tag}>\n{data}\n</{tag}>'
html=re.sub(r'<link rel="stylesheet" href="(assets/[a-z]+\.css)">',inline,html)
html=re.sub(r'<script src="(assets/[a-z]+\.js)"></script>',inline,html)
html=re.sub(r'<link rel="(?:manifest|icon)" [^>]*>','',html)
html=html.replace("script-src 'self'; style-src 'self'", "script-src 'unsafe-inline'; style-src 'unsafe-inline'")
html=html.replace("manifest-src 'self'; worker-src 'self'", "manifest-src 'none'; worker-src 'none'")
html=html.replace("const appHost=location.protocol==='https:'||location.hostname==='localhost';","const appHost=false;")
assert 'src="assets/' not in html and 'href="assets/' not in html
out.write_text(html,encoding='utf-8')
print(out.name)
