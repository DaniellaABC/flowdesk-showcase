// Run from any folder with Node 22+ (no dependencies).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname,'..','docs');
const html = fs.readFileSync(path.join(root,'index.html'),'utf8');
const scripts = [...html.matchAll(/<script src="(assets\/[a-z]+\.js)">/g)].map(m=>m[1]);
assert.equal(scripts.length,8);
for(const [,css] of html.matchAll(/href="(assets\/[a-z]+\.css)"/g)) assert(fs.existsSync(path.join(root,css)));
assert(html.includes("connect-src 'none'"));
const nodes=new Map();
function item(id){
  if(!nodes.has(id))nodes.set(id,{hidden:false,value:'',textContent:'',innerHTML:'',dataset:{},options:[],setAttribute(){},querySelector(){return item(id+'-text')},select(){}});
  return nodes.get(id);
}
let link='';
const location=new URL('https://test.example/repo/?lang=en&file=sensitive#tool');
const env=vm.createContext({
  assert,Blob,URL,URLSearchParams,TextEncoder,TextDecoder,DecompressionStream,location,atob,btoa,
  setTimeout:()=>0,console,navigator:{language:'zh-CN',clipboard:{writeText:async t=>{link=t}}},
  history:{replaceState:(_s,_t,url)=>{location.href=url}},
  window:{addEventListener(){},scrollTo(){}},document:{documentElement:item('root'),getElementById:item,querySelectorAll(){return []},addEventListener(){}}
});
function run(code){return vm.runInContext(code,env)}
for(const script of scripts){
 const source=fs.readFileSync(path.join(root,script),'utf8');
 new vm.Script(source,{filename:script}).runInContext(env)
}
async function test(){
 assert.equal(item('lite').hidden,false);
 await item('shareView').onclick();
 assert.equal(link,'https://test.example/repo/?lang=en#tool');
 assert.equal(run("sharedURL('file:///private/orders.xlsx','zh','tool')"),'');
 for(const l of ['zh','en','fr','ko']){
  run("lang='"+l+"';go('case')");
  assert(item('diagramBody').innerHTML.includes('4 + 3'));
  run("pooled=false;draw()");
  assert(item('diagramBody').innerHTML.includes('5 + 3'));
  run("pooled=true;type='general';draw();type='excel';draw()");
  assert.equal(run('examples[lang].report.pending'),0);
  assert.equal(run('examples[lang].report.changed'),24);
  await item('shareView').onclick();
  assert.equal(link,'https://test.example/repo/?lang='+l+'#case')
 }
 await run(`(async()=>{
  const a={name:'East',file:'one',on:true,rows:csvRows('Order,Item,Qty,Usage\\n001,"ID,a",12,2\\n002,ID-b,8,3\\n003,"ID,a",3,2')};
  const b={name:'West',file:'two',on:true,rows:csvRows('Order,Qty,Item,Usage\\n004,5,"ID,a",2\\n005,4,ID-b,3')};
  dataSheets=[a,b];dataSheets.forEach(s=>resetSheet(s,0));
  mode='sum';group='Item';amount='Qty';factor='Usage';
  const {tables}=calculateLite();
  assert.deepEqual(tables[0].rows,[['ID,a',40],['ID-b',36]]);
  const data=new Uint8Array(await toXlsx(tables).arrayBuffer()),raw=await unzip(data);
  assert((await raw('xl/worksheets/sheet1.xml')).includes('ID,a'));
  assert((await raw('xl/worksheets/sheet2.xml')).includes('001'));
  a.rows.push(a.rows[1]);dedup=true;assert.equal(calculateLite().dropped,1);
  a.rows.push(['008','ID-a','bogus',3]);assert.throws(calculateLite);a.rows.pop();
  b.names[2]='Order';assert.throws(calculateLite);
  for(const [name,bytes] of testSheets){
   const f=await unzip(Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)));
   assert((await f('xl/worksheets/sheet1.xml')).includes('Usage'))
  }
 })()`);
 console.log('PASS: startup, links, locales, two packing rules, sample files, merge, quantity calculation, invalid rows, duplicates and XLSX export.')
}
test().catch(error=>{console.error(error);process.exitCode=1})
