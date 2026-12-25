// Check the last published version only. A deployment may still be in progress.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({serviceWorkers:'block'});
  const root='https://daniellaabc.github.io/flowdesk-showcase/';
  p.setDefaultTimeout(12000);
  const requests=[];
  p.on('request',r=>{const url=new URL(r.url());if(url.protocol==='http:'||url.protocol==='https:')requests.push(url.host)});
  for(const l of ['zh','en']){
   const response=await p.goto(root+'?lang='+l+'#guide');
   assert(response.ok());
   await p.waitForSelector('.features');
   const survey=await p.getAttribute('#survey','href');
   assert.equal(survey,root+'feedback.html?lang='+l);
   await p.goto(survey);
   await p.waitForSelector('#tool option',{state:'attached'});
   assert.equal(await p.locator('#tool option').count(),9);
   assert.match(await p.getAttribute('#email','href'),/^mailto:/);
   assert(await p.isDisabled('#github'));
   await p.goto(root+'?lang='+l+'#lookup');
   await p.click('#reviewSample');
   await p.waitForSelector('#output table');
   assert.equal(await p.locator('#output tbody tr').count(),5);
  }
  assert(requests.every(host=>host==='daniellaabc.github.io'));
  console.log('Published guide, feedback and mismatch demo reachable in Chinese and English. No third-party requests.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
