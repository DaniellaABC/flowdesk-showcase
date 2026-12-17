// Real browser, isolated copy of the app, fake HTTPS mail/REST provider. No email leaves the test.
const {chromium}=require('playwright-core');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 const host='https://abcdefghijklmnopqrst.supabase.co';
 const records=new Map(),events=[];
 const device=async lang=>{
  const context=await b.newContext({serviceWorkers:'block',viewport:{width:390,height:850}});
  const p=await context.newPage();
  p.setDefaultTimeout(6000);
  await p.route('**/*',async route=>{
   const req=route.request(),url=new URL(req.url());
   if(url.origin==='http://localhost:8423')return route.continue();
   if(url.origin!==host)return route.abort();
   const send=(obj,status=200)=>route.fulfill({status,json:obj,headers:{'Access-Control-Allow-Origin':'http://localhost:8423','Access-Control-Allow-Methods':'POST, GET, DELETE, OPTIONS','Access-Control-Allow-Headers':'authorization, apikey, content-type, prefer'}});
   if(req.method()==='OPTIONS')return send({});
   const body=req.postDataJSON()||{};
   events.push([url.pathname,body]);
   if(url.pathname==='/auth/v1/otp')return send({});
   if(url.pathname==='/auth/v1/verify')return body.token==='01234567'?send({user:{id:body.email.split('@')[0],email:body.email},expires_in:3000,access_token:body.email.split('@')[0]}):send({error:'invalid'},403);
   const user=req.headers().authorization?.slice(7);
   if(url.pathname==='/auth/v1/logout')return send({});
   if(url.pathname!=='/rest/v1/flowdesk_preferences'||!user)return send({},401);
   if(req.method()==='POST'){
    if(body.user_id!==user)return send({},403);
    records.set(user,body);return send({})
   }
   if(url.searchParams.get('user_id')!=='eq.'+user)return send({},403);
   if(req.method()==='DELETE'){records.delete(user);return send({})}
   return send(records.has(user)?[records.get(user)]:[])
  });
  await p.goto('http://localhost:8423/?lang='+lang+'#text');
  return p
 };
 const sign=async(p,user)=>{
  await p.click('#mailAccount');await p.fill('#maddr',user+'@example.invalid');await p.click('#msend');
  await p.waitForSelector('#mcode');assert(await p.isDisabled('#msend'));
  await p.fill('#mcode','12345678');await p.click('#mverify');await p.waitForFunction(()=>!document.querySelector('#mverify').disabled);
  assert(await p.isVisible('#mcode'));await p.fill('#mcode','01234567');await p.click('#mverify');await p.waitForSelector('#msave');
  assert.equal(await p.textContent('#mailPanel code'),'FD-'+user);
 };
 try{
  const p=await device('zh');
  await p.fill('#source','FAKE-LOCAL-DRAFT');await p.uncheck('#trim');await sign(p,'alice');
  await p.click('#msave');await p.waitForFunction(()=>document.querySelector('#mnotice').textContent==='已保存');
  assert.equal(records.get('alice').trim,false);
  assert.deepEqual(Object.keys(records.get('alice')).sort(),['blanks','dedup','join','page','trim','unique','user_id']);
  assert(!JSON.stringify(events).includes('FAKE-LOCAL-DRAFT'));
  assert(!await p.evaluate(()=>JSON.stringify(localStorage).includes('alice')));
  await p.click('#mexit');await p.waitForSelector('#maddr');await p.click('#mclose');
  await sign(p,'bob');await p.click('#mrestore');await p.waitForFunction(()=>document.querySelector('#mnotice').textContent==='尚未保存过设置。');
  const q=await device('en');await sign(q,'alice');
  await q.click('#mrestore');await q.waitForSelector('#mailPanel',{state:'hidden'});
  assert(!await q.isChecked('#trim'));assert.equal(await q.inputValue('#source'),'');
  await q.click('#mailAccount');q.once('dialog',d=>d.accept());await q.click('#merase');
  await q.waitForFunction(()=>document.querySelector('#mnotice').textContent==='Deleted');assert.equal(records.size,0);
  console.log('Simulated mail verified on two browser profiles: resend, bad OTP, return, per-account settings, draft exclusion, deletion.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
