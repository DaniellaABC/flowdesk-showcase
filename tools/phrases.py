from pathlib import Path
import re,json
a=Path(__file__).resolve().parents[1]/'docs'/'assets'
p=a/'labels.js'
s=p.read_text().split('// Generated dictionary')[0]
words={k:v[0] for k,v in json.loads(s.split('=',1)[1].split(';',1)[0]).items()}
for js in sorted(a.glob('*.js')):
 for k,v in re.findall(r"(?:tr|lt|msg)\('([^']+)','([^']+)'",js.read_text() if js!=p else s):
  words[k]=v
p.write_text(s+'// Generated dictionary\nconst phraseBook='+json.dumps(words,ensure_ascii=False,indent=1)+''';
try{for(const raw of Object.values(JSON.parse(localStorage.getItem('fdOfficePacks')||'{}'))){
 try{const p=readPack(raw);packs[p.code]=p}catch{}
}}catch{}
''')
print(len(words))
