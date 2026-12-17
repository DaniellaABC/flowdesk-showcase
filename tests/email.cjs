const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const js=fs.readFileSync(__dirname+'/../docs/assets/email.js','utf8').split('if(emailConfig){')[0];
const make=vm.runInNewContext(js+'\nmakeEmailClient');
const cfg={origin:'https://abcdefghijklmnopqrst.supabase.co',key:'sb_publishable_abcdefghijklmnop'};
const state=new Map(),email='one@example.invalid';
let who='one';
async function provider(url,req){
 const answer=v=>({ok:true,text:async()=>JSON.stringify(v)||''});
 const body=req.body&&JSON.parse(req.body);
 if(url.endsWith('/otp'))return answer({});
 if(url.endsWith('/verify'))return answer({access_token:who,user:{id:who,email},expires_in:3000});
 const uid=req.headers.Authorization.replace('Bearer ','');
 if(url.includes('/logout'))return answer();
 if(req.method==='POST'){assert.equal(uid,body.user_id);state.set(uid,body);return answer()}
 if(req.method==='DELETE'){state.delete(uid);return answer()}
 return answer(state.has(uid)?[state.get(uid)]:[])
}
(async()=>{
 const a=make(cfg,provider);await assert.rejects(a.restore());await a.send(email);await assert.rejects(a.verify('wrong@example.invalid','123456'));await a.verify(email,'123456');
 const data={page:'sum',trim:true,blanks:true,unique:false,dedup:true,join:' / '};
 await a.save({...data,source:'test',pattern:'sensitive',name:'a.xlsx'});assert.deepEqual(Object.keys(state.get(who)).sort(),[...Object.keys(data),'user_id'].sort());await a.logout();await assert.rejects(a.restore());
 const b=make(cfg,provider);who='two';await b.send(email);await b.verify(email,'123456');assert.equal(await b.restore(),null);
 who='one';const c=make(cfg,provider);await c.send(email);await c.verify(email,'012345');assert.deepEqual({...await c.restore()},data);await c.erase();assert.equal(await c.restore(),null);
 console.log('Mock OTP, no workbook/text egress, restore, isolation and deletion passed');
})().catch(e=>{console.error(e);process.exitCode=1});
