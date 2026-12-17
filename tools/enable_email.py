"""Enable only after provisioning a dedicated Supabase project, email templates, SMTP and RLS."""
import argparse, re, json
from pathlib import Path
p=argparse.ArgumentParser()
p.add_argument('project')
p.add_argument('publishable_key')
p.add_argument('--test-copy',action='store_true',help='Use only inside the disposable GitHub Actions copy')
args=p.parse_args()
if not re.fullmatch('[a-z0-9]{20}',args.project) or not re.fullmatch('sb_publishable_[A-Za-z0-9_-]{16,200}',args.publishable_key):
    p.error('A project ref and public sb_publishable_ key are required. Never use a secret key.')
root=Path(__file__).resolve().parents[1]/'docs'
url='https://'+args.project+'.supabase.co'
js=root/'assets/email.js'
html=root/'index.html'
conf=json.dumps(dict(origin=url,key=args.publishable_key))
if args.test_copy:
    import os
    tmp=os.environ.get('RUNNER_TEMP','')
    if not tmp or root.parent.resolve()!=Path(tmp,'mail').resolve() or args.project!='abcdefghijklmnopqrst':
        raise SystemExit('Use a disposable CI copy for tests')
    js.write_text(re.sub(r'^const emailConfig=.*?;$', 'const emailConfig=null;',js.read_text(),flags=re.M))
    html.write_text(re.sub(r'connect-src https://[a-z0-9]{20}\.supabase\.co;', "connect-src 'none';",html.read_text()))
if 'const emailConfig=null;' not in js.read_text() or "connect-src 'none'" not in html.read_text():raise SystemExit('Check existing config first')
js.write_text(js.read_text().replace('const emailConfig=null;', 'const emailConfig='+conf+';'))
html.write_text(html.read_text().replace("connect-src 'none'", 'connect-src '+url))
