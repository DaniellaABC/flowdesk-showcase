// Small OOXML reader for rectangular value tables. Never loads external relationships.
const utf8=new TextEncoder(),u8=bytes=>new TextDecoder('utf-8',{fatal:true}).decode(bytes);
const fail=(why='')=>{throw Error(why||tr('无法读取。请另存为普通 .xlsx 或 UTF-8 CSV。','Save as a regular .xlsx or UTF-8 CSV.','Enregistrez en .xlsx ou CSV UTF-8.','일반 .xlsx 또는 UTF-8 CSV로 저장하세요.'))};
const cap=()=>fail(tr('数据量过大，请拆分后重试。','File too large. Split it and retry.','Fichier trop volumineux. Scindez-le.','파일을 나누어 다시 시도하세요.'));
const crcTable=Array.from({length:256},(_,i)=>{for(let j=0;j<8;j++)i=i&1?0xedb88320^(i>>>1):i>>>1;return i>>>0});
function crc(bytes){let n=-1;for(const x of bytes)n=(n>>>8)^crcTable[(n^x)&255];return (n^-1)>>>0}
async function unzip(bytes){
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),u16=p=>view.getUint16(p,true),u32=p=>view.getUint32(p,true);
 let p=bytes.length-22;while(p>=Math.max(0,bytes.length-65557)&&u32(p)!==0x06054b50)p--;
 if(p<0||u32(p)!==0x06054b50)fail();
 let n=u16(p+10),pos=u32(p+16),size=0,entries=new Map();
 if(n>1500)cap();
 for(let i=0;i<n;i++){
  if(u32(pos)!==0x02014b50||u16(pos+8)&1)fail();
  const len=u16(pos+28),path=u8(bytes.subarray(pos+46,pos+46+len)),off=u32(pos+42),compressed=u32(pos+20),raw=u32(pos+24);
  if((size+=raw)>48e6)cap();
  if(entries.has(path)||u32(off)!==0x04034b50)fail();
  const start=off+30+u16(off+26)+u16(off+28);
  if(start+compressed>bytes.length)fail();
  entries.set(path,{start,compressed,raw,method:u16(pos+10),hash:u32(pos+16)});
  pos+=46+len+u16(pos+30)+u16(pos+32)
 }
 return async name=>{
  const ent=entries.get(name);if(!ent)return null;
  let b=bytes.subarray(ent.start,ent.start+ent.compressed);
  if(ent.method===8){
   const stream=new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
   b=new Uint8Array(ent.raw);let t=0;
   for(;;){const {done,value}=await stream.read();if(done)break;if(t+value.length>b.length){await stream.cancel();cap()}b.set(value,t);t+=value.length}
   if(t!==ent.raw)fail()
  }else if(ent.method!==0)fail();
  if(b.length!==ent.raw||crc(b)!==ent.hash)fail();
  return u8(b)
 }
}
function xml(s){
 if(!s||/<!DOCTYPE|<!ENTITY/i.test(s))fail();
 const doc=new DOMParser().parseFromString(s,'application/xml');
 if(doc.getElementsByTagName('parsererror').length)fail();return doc
}
const all=(node,name)=>Array.from(node.getElementsByTagNameNS('*',name));
const rich=n=>all(n,'t').filter(k=>k.parentNode.localName!=='rPh').map(k=>k.textContent).join('');
function cellLetter(n){let s='';for(;n;n=Math.floor((n-1)/26))s=String.fromCharCode((n-1)%26+65)+s;return s}
const nonempty=x=>x!=null&&String(x).trim()!=='';
function csvRows(raw){
 const sep=raw.split(/[\n\r]/,1)[0].includes('\t')?'\t':',';
 let rows=[],r=[],val='',q=false,total=0;
 for(let i=0;i<raw.length;i++){
  const ch=raw[i];
  if(ch==='"'&&(q||!val)){if(q&&raw[i+1]==='"'){val+='"';i++}else q=!q}
  else if(!q&&(ch===sep||ch==='\n'||ch==='\r')){
   r.push(val);val='';if(++total>200000||r.length>256)cap();
   if(ch!==sep){rows.push(r);r=[];if(ch==='\r'&&raw[i+1]==='\n')i++}
  }else val+=ch
 }
 if(q)fail();if(val||r.length)rows.push([...r,val]);return rows
}
async function parseBook(file){
 const bytes=new Uint8Array(await file.arrayBuffer());
 if(/\.csv$/i.test(file.name))return [{name:'CSV',rows:csvRows(u8(bytes))}];
 if(!/\.xlsx$/i.test(file.name))fail();
 const open=await unzip(bytes),book=xml(await open('xl/workbook.xml')),rels=xml(await open('xl/_rels/workbook.xml.rels'));
 const paths=new Map(all(rels,'Relationship').filter(e=>e.getAttribute('TargetMode')!=='External').map(e=>[e.getAttribute('Id'),e.getAttribute('Target')]));
 const shared=await open('xl/sharedStrings.xml'),ss=shared?all(xml(shared),'si').map(rich):[],result=[];
 let cells=0;
 for(const el of all(book,'sheet')){
  if(['hidden','veryHidden'].includes(el.getAttribute('state')))continue;
  const id=Array.from(el.attributes).find(a=>a.localName==='id')?.value,path=paths.get(id);
  if(!path)fail();
  const loc=path.startsWith('/')?path.slice(1):'xl/'+path.replace(/^\.\//,'');
  if(loc.includes('chartsheets/'))continue;
  const doc=xml(await open(loc)),rows=[],name=el.getAttribute('name');
  for(const row of all(doc,'row')){
   const index=Number(row.getAttribute('r')||rows.length+1)-1;
   if(index>50000||index<0||!Number.isInteger(index))cap();
   const r=[];
   for(const c of all(row,'c')){
    if(++cells>200000)cap();
    const addr=c.getAttribute('r'),key=addr?.match(/^[A-Z]+/)?.[0],kind=c.getAttribute('t');
    const i=key?[...key].reduce((v,l)=>26*v+l.charCodeAt(0)-64,0)-1:r.length;
    const v=all(c,'v')[0]?.textContent;
    if(kind==='e'||(all(c,'f').length&&!nonempty(v)))fail(name+' '+addr+' · '+tr('公式无缓存或出错，请在 Excel 重算并保存。','Resolve errors and recalculate in Excel.','Recalculez et corrigez les erreurs dans Excel.','Excel에서 오류를 수정하고 다시 계산하세요.'));
    let value=kind==='inlineStr'?rich(c):kind==='s'?ss[Number(v)]:kind==='b'?(v==='1'?'TRUE':'FALSE'):v;
    if(!nonempty(value))continue;
    if(i>255)cap();
    if((!kind||kind==='n')&&Number.isFinite(+value)&&Math.abs(+value)<1e15)value=Number(value);
    r[i]=value
   }
   if(r.length)rows[index]=r
  }
  if(rows.length)result.push({name,rows})
 }
 return result
}
function zipStore(entries){
 let output=[],directory=[],offset=0,dirSize=0;
 function head(n,list){const a=new Uint8Array(n),view=new DataView(a.buffer);for(const [i,v,b] of list)b?view.setUint32(i,v,true):view.setUint16(i,v,true);return a}
 for(const [path,text] of entries){
  const name=utf8.encode(path),data=text instanceof Uint8Array?text:utf8.encode(text),hash=crc(data);
  const fields=[[4,20],[6,2048],[12,33],[14,hash,1],[18,data.length,1],[22,data.length,1],[26,name.length]];
  const l=head(30,[[0,0x04034b50,1],...fields]),d=head(46,[[0,0x02014b50,1],[4,20],...fields.map(([i,v,b])=>[i+2,v,b]),[42,offset,1]]);
  output.push(l,name,data);directory.push(d,name);offset+=30+name.length+data.length;dirSize+=46+name.length
 }
 const end=head(22,[[0,0x06054b50,1],[8,entries.length],[10,entries.length],[12,dirSize,1],[16,offset,1]]);
 return new Blob([...output,...directory,end],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}
function xtext(s){
 const v=String(s);if(v.length>32767||/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(v))fail();
 return h(v).replace(/\r/g,'&#13;')
}
function toXlsx(tables){
 const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main',rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
 const rels=s=>'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+s+'</Relationships>';
 const many=f=>tables.map((t,i)=>f(i+1,t)).join('');
 const entries=[
 ['[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+many(i=>'<Override PartName="/xl/worksheets/sheet'+i+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>')+'</Types>'],
 ['_rels/.rels',rels('<Relationship Id="r1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/>')],
 ['xl/workbook.xml','<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets>'+many((i,t)=>'<sheet name="'+xtext(t.name)+'" sheetId="'+i+'" r:id="r'+i+'"/>')+'</sheets></workbook>'],
 ['xl/_rels/workbook.xml.rels',rels(many(i=>'<Relationship Id="r'+i+'" Type="'+rel+'/worksheet" Target="worksheets/sheet'+i+'.xml"/>'))]
 ];
 tables.forEach(({cols,rows},n)=>{
  const body=[cols,...rows].map((r,i)=>'<row r="'+(i+1)+'">'+r.map((v,j)=>{
   const ref=cellLetter(j+1)+(i+1);
   if(v==null||v==='')return '';
   return '<c r="'+ref+'" '+(typeof v==='number'?'t="n"><v>'+v+'</v>':'t="inlineStr"><is><t xml:space="preserve">'+xtext(v)+'</t></is>')+'</c>'
  }).join('')+'</row>').join('');
  entries.push(['xl/worksheets/sheet'+(n+1)+'.xml','<worksheet xmlns="'+ns+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="'+cols.length+'" width="21" customWidth="1"/></cols><sheetData>'+body+'</sheetData><autoFilter ref="A1:'+cellLetter(cols.length)+(rows.length+1)+'"/></worksheet>'])
 });return zipStore(entries)
}
