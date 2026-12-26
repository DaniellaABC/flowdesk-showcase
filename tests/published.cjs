// Verify the public installer against this checkout without running it.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({serviceWorkers:'block'});
  const root='https://daniellaabc.github.io/flowdesk-showcase/';
  p.setDefaultTimeout(12000);
  const source=require('node:fs').readFileSync(require('node:path').join(__dirname,'../docs/download.html'),'utf8');
  const expected=source.match(/id="digest">([a-f0-9]{64})</)[1];
  const url='https://github.com/DaniellaABC/flowdesk-showcase/releases/latest/download/FlowDesk-Setup.exe';
  const installer=await fetch(url,{signal:AbortSignal.timeout(60000)});
  assert(installer.ok);
  assert.equal(require('node:crypto').createHash('sha256').update(Buffer.from(await installer.arrayBuffer())).digest('hex'),expected);
  console.log('Latest public Windows installer verified',expected);
  for(let n=0;n<18;n++){
   const res=await p.goto(root+'download.html?verify='+Date.now());
   if(res.ok()&&await p.textContent('#digest')===expected)break;
   await p.waitForTimeout(6000)
  }
  assert.equal(await p.textContent('#digest'),expected);
  const requests=[];
  p.on('request',r=>{const url=new URL(r.url());if(url.protocol==='http:'||url.protocol==='https:')requests.push(url.host)});
  for(const l of ['zh','en']){
   const response=await p.goto(root+'?lang='+l+'#guide');
   assert(response.ok());
   await p.waitForSelector('.features');
   await p.waitForSelector('.releaseInfo');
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
