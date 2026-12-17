// Node 22+. Set TEST_OUT to an existing scratch folder for independent workbook checks.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const docs=path.join(__dirname,'..','docs');
const index=fs.readFileSync(path.join(docs,'index.html'),'utf8');
const scripts=Array.from(index.matchAll(/<script src="(.+?)">/g),m=>fs.readFileSync(path.join(docs,m[1]),'utf8'));
assert.equal(scripts.length,10);
assert(index.includes("connect-src 'none'")||/connect-src https:\/\/[a-z0-9]{20}\.supabase\.co;/.test(index));
const nodes=new Map();
function node(id){
 if(!nodes.has(id))nodes.set(id,{dataset:{},value:'',textContent:'',innerHTML:'',options:[{},{},{}],setAttribute(){},querySelector(sel){return node(id+sel)},querySelectorAll(){return []},appendChild(){},addEventListener(){}});
 return nodes.get(id)
}
const env=vm.createContext({assert,fetch:async()=>{throw Error('Unexpected external call during startup')},Blob,File,URL,URLSearchParams,TextEncoder,TextDecoder,DecompressionStream,console,
 atob,btoa,setTimeout:()=>0,location:new URL('https://example.org/repo/?lang=en&file=secret#guide'),
 navigator:{language:'en'},window:{addEventListener(){},matchMedia(){return {matches:false}}},
 document:{documentElement:node('html'),getElementById:node,querySelectorAll(){return []},createElement:node},
 output:async(n,b)=>{if(process.env.TEST_OUT)fs.writeFileSync(path.join(process.env.TEST_OUT,n),new Uint8Array(await b.arrayBuffer()))}
});
for(const s of scripts)vm.runInContext(s,env);
vm.runInContext(fs.readFileSync(path.join(__dirname,'cases.js'),'utf8'),env).catch(err=>{console.error(err);process.exitCode=1});
