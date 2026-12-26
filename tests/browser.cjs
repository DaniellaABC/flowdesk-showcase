const {chromium}=require('playwright-core'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome'}),p=await b.newPage({viewport:{width:1440,height:1020},deviceScaleFactor:1.25});
 try{
 p.setDefaultTimeout(5000);fs.mkdirSync('evidence',{recursive:true});
 const snap=(name,selector)=>p.locator(selector).screenshot({path:'evidence/'+name+'.png'});
 const go=(v,lang='en')=>p.goto('http://localhost:8422/?lang='+lang+'#'+v);
 await go('guide','zh');
 assert.equal(await p.getAttribute('#survey','href'),'https://daniellaabc.github.io/flowdesk-showcase/feedback.html?lang=zh');
 await p.goto('http://localhost:8422/feedback.html?lang=zh');
 assert.equal(await p.locator('a[href*="chatgpt"]').count(),0);
 await p.selectOption('#tool',{index:2});
 await p.check('input[value="2"]');
 await p.fill('#note','demo & ? + <test>');
 assert((await p.textContent('#preview')).includes('跨表匹配'));
 const target=new URL(await p.getAttribute('#email','href'));
 assert.equal(target.protocol,'mailto:');assert.equal(target.pathname,'dong8306@qq.com');
 assert.equal(target.searchParams.get('body'),await p.textContent('#preview'));
 await p.click('#language');
 assert.equal(await p.inputValue('#note'),'demo & ? + <test>');
 await p.click('summary');assert(await p.isDisabled('#github'));
 await p.evaluate(()=>window.open=url=>window.captured=url);
 await p.check('#consent');await p.click('#github');
 const publicLink=new URL(await p.evaluate(()=>window.captured));
 assert.equal(publicLink.origin+publicLink.pathname,'https://github.com/DaniellaABC/flowdesk-showcase/issues/new');
 assert.equal(publicLink.searchParams.get('body'),await p.textContent('#preview'));
 await p.fill('#note','');assert(await p.isDisabled('#github'));
 await p.click('#reset');await p.click('summary');await snap('feedback','body');
 await p.setViewportSize({width:360,height:840});await p.click('#language');
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
 await p.setViewportSize({width:1440,height:1020});
 await go('guide','zh');
 await p.click('#addLang');await p.getByText('日本語',{exact:true}).first().click();
 assert.equal(await p.textContent('#story h1'),'今日は何をしますか？');
 await p.selectOption('#lang','zh');
 assert.equal(await p.getAttribute('#desktop','href'),'./download.html');
 await p.goto('http://localhost:8422/download.html');
 assert.equal(await p.getAttribute('#get','href'),'https://github.com/DaniellaABC/flowdesk-showcase/releases/download/v7.0.5/FlowDesk-Setup.exe');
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
 await p.reload(); await go('lookup','zh');
 await p.click('#reviewSample');await p.waitForSelector('#output table');
 assert.equal(await p.locator('#output table tbody tr').count(),5);
 assert((await p.textContent('#output table')).includes('未匹配'));
 await snap('mismatch','#output');
 await p.selectOption('#lang','en');await snap('reviewEnglish','#output');
 await p.uncheck('#unique');assert.equal(await p.locator('#output table tbody tr').count(),6);
 for(const task of ['tool','lookup','sum','split']){
  await p.reload();await go(task);await p.click('#sample');await p.waitForSelector('#output table');
  await snap(task,'#output');await snap(task+'panel','.litegrid>.pane:nth-child(2)');
  const dl=p.waitForEvent('download');await p.click('#downloadLite');
  assert(await p.isDisabled('#saveAll'));
  if(task!=='split'){
   assert.equal(await p.locator('[data-result-col]:checked').count(),0);
   await p.locator('[data-result-col]').first().check();await p.check('#reviewOK');
   assert(await p.isEnabled('#saveCopy'));await p.locator('[data-result-col]').nth(1).check();
   assert(!(await p.isChecked('#reviewOK')));await p.check('#reviewOK');await p.click('#saveCopy')
  }else{await p.check('#reviewOK');await p.click('#saveAll')}
  assert((await dl).suggestedFilename().endsWith(task==='split'?'.zip':'.xlsx'))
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
