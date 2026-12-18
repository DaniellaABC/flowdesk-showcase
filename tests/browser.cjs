const {chromium}=require('playwright-core'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'}),p=await b.newPage({viewport:{width:1440,height:1020},deviceScaleFactor:1.25});
 try{
 p.setDefaultTimeout(5000);fs.mkdirSync('evidence',{recursive:true});
 const snap=(name,selector)=>p.locator(selector).screenshot({path:'evidence/'+name+'.png'});
 const go=(v,lang='en')=>p.goto('http://localhost:8422/?lang='+lang+'#'+v);
 await go('guide','zh');
 assert.equal(await p.getAttribute('#desktop','href'),'./download.html');
 await p.goto('http://localhost:8422/download.html');
 assert.equal(await p.getAttribute('#get','href'),'https://github.com/DaniellaABC/flowdesk-showcase/releases/download/v7.0.3/FlowDesk-Setup.exe');
 assert.match(await p.textContent('#digest'),/^[0-9a-f]{64}$/);
 await snap('download-zh','body');
 await p.locator('summary').click();
 await p.setInputFiles('#file',{name:'test.exe',mimeType:'application/octet-stream',buffer:Buffer.from('invalid')});
 assert.match(await p.textContent('#state'),/不一致/);
 await p.setViewportSize({width:360,height:810});
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
 await p.setViewportSize({width:1440,height:1020});
 await go('guide');await snap('cover','body');await snap('grid','.features');
 await p.click('#addLang');const file=p.waitForEvent('download');await p.click('#template');
 const path=await (await file).path();const v=JSON.parse(fs.readFileSync(path,'utf8'));
 assert.equal(v.code,'es');await p.setInputFiles('#langFile',{name:'es.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(v))});
 await p.getByText('Guía de funciones',{exact:true}).waitFor();await p.reload();await p.selectOption('#lang','es');await p.getByText('Guía de funciones',{exact:true}).waitFor();
 await p.selectOption('#lang','en');await p.click('#addLang');await snap('language','#languages');await p.click('#leave');
 for(const task of ['tool','lookup','sum','split']){
  await p.reload();await go(task);await p.click('#sample');await p.waitForSelector('#output table');
  await snap(task,'#output');await snap(task+'panel','.litegrid>.pane:nth-child(2)');
  const dl=p.waitForEvent('download');await p.click('#downloadLite');assert((await dl).suggestedFilename().endsWith(task==='split'?'.zip':'.xlsx'))
 }
 for(const task of ['text','compose']){
  await go(task);await p.click('#tryText');await snap(task,'.deskgrid');await snap(task+'panel','.deskgrid>.pane:nth-child(2)')
 }
 await p.click('#remember');await p.check('#keepDraft');await p.click('#keepHere');
 const id=await p.textContent('#localID');assert.match(id,/^FD-L-/);
 await p.click('#closeLocal');await p.fill('#source','Name\tTopic\nLina\tPoetry');await p.reload();
 assert((await p.inputValue('#source')).includes('Poetry'));await p.click('#remember');assert.equal(await p.textContent('#localID'),id);
 await p.uncheck('#keepDraft');await p.click('#keepHere');await p.click('#closeLocal');await p.reload();assert.equal(await p.inputValue('#source'),'');
 await go('guide');await p.click('#continueWork');await p.waitForSelector('#source');
 await p.click('#remember');p.once('dialog',d=>d.accept());await p.click('#forgetHere');await p.reload();assert.equal(await p.evaluate(()=>localStorage.getItem('flowdesk:remember-v1')),null);
 await go('guide');await p.setViewportSize({width:410,height:900});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
 await p.evaluate(()=>navigator.serviceWorker.ready);await p.context().setOffline(true);await p.reload();await p.waitForSelector('.features');
 console.log('Verified language import, offline reload, mobile layout and XLSX/ZIP downloads')
 }finally{await b.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
