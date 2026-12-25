(async()=>{
 for(lang of ['zh','en','ko','fr']){
  for(page of ['guide','tool','lookup','sum','split','text','compose']){
   draw();assert(!document.title.includes('undefined'));
   assert.equal(sharedURL(location.href,lang,page),'https://example.org/repo/?lang='+lang+'#'+page);
   assert(!byId(page==='guide'?'story':page==='text'||page==='compose'?'textDesk':'lite').innerHTML.includes('undefined'))
  }
 }
 assert.equal(sharedURL('file:///Users/someone/Desktop/a.html','en','guide'),'');
 assert.equal(routePage('#case'),'guide');assert.equal(routeLanguage('?lang=ko','en'),'ko');
 assert.equal(transformText({source:' A   B \n\nA B\n C',trim:true,blanks:true,unique:true,join:', '},false).value,'A B, C');
 assert.equal(transformText({source:'Name,Day\n"M,M",Mon\nB,Tue',pattern:'{Day} {Name}'},true).value,'Mon M,M\n\nTue B');
 assert.throws(()=>transformText({source:'Name,Day\nZ,Mon',pattern:'{X}'},true));
 assert.throws(()=>transformText({source:'Name,Day\nZ,',pattern:'{Day}'},true));
 assert.equal(h('<b>'), '&lt;b&gt;');
 const sample=readPack({code:'es',name:'Español',strings:{...phraseBook,'功能指南':'Guía'}});
 packs.es=sample;lang='es';assert.equal(featureNames().guide,'Guía');assert.equal(featureNames().sum,'Group & calculate');
 assert.throws(()=>readPack({code:'en',name:'invalid',strings:{'功能指南':'abc'}}));
 assert.throws(()=>readPack({code:'it',name:'x',strings:{'功能指南':'<img>'}}));
 lang='en';page='tool';draw();
 const csv=(n,s)=>new File([s],n+'.csv');
 await readBatch([csv('a','Team,Hours,Cost\nA,2,4\nA,2,4\nB,5,6'),csv('b','Dept,Hours,Cost\nA,3,8\nC,2,9')],false);
 assert.equal(dataSheets.length,2);
 assert.equal(calculateLite().missing,2);
 dataSheets[1].names[0]='Team';dedup=true;
 assert.equal(calculateLite().raw,5);assert.equal(calculateLite().dropped,1);
 mode='sum';group='Team';amount='Hours';factor='Cost';
 assert.deepEqual(calculateLite().tables[0].rows,[['A',32],['B',30],['C',18]]);
 await output('sum.xlsx',toXlsx(calculateLite().tables));
 mode='split';const parts=calculateLite().groups;assert.equal(parts.length,3);assert.equal(parts[0].rows.length,2);
 await output('split.zip',await saveGroups(parts));
 mode='lookup';refIndex=1;matchCols=['Team'];let joined=calculateLite();
 assert.equal(joined.unmatched,1);assert.deepEqual(joined.tables[0].rows[0],['A','2','4','3','8','Matched']);
 await output('match.xlsx',toXlsx(joined.tables));
 dataSheets[1].rows.push(['A','2','7']);assert.throws(calculateLite);
 matchCols=['Team','Hours'];assert.equal(calculateLite().tables[0].rows[0][3],'7');
 dataSheets[1].rows.push(['','2','7']);assert.throws(calculateLite);
 clearData();mode='lookup';await readBatch(demoRows('review').map(([name,cols,rows])=>csv(name+'.csv',[cols,...rows].map(r=>r.join(',')).join('\n'))),'review');refIndex=2;
 const check=calculateLite();
 assert.deepEqual([check.raw,check.dropped,check.unmatched,check.tables[0].rows.length],[6,1,1,5]);
 assert.deepEqual(check.tables[0].rows.at(-1).slice(-2),['','Unmatched']);
 await output('review.xlsx',toXlsx(check.tables));
 dataSheets[2].rows.push(['Design','B2']);assert.throws(calculateLite,/duplicate reference key/);
 assert.equal(demoFiles('lookup').length,3);
 const example=demoFiles('lookup')[0],open=await unzip(new Uint8Array(await example.arrayBuffer()));
 assert((await open('xl/worksheets/sheet1.xml')).includes('Design'));
 await output('sample.xlsx',example);
 await output('literal.xlsx',toXlsx([{name:'Data',cols:['ID','Note'],rows:[['0010','=1+1'],['0001','<b>&']]}]));
 console.log('OK · 28 localized routes, private URLs, text, templates, CSV, XLSX, deduplication, totals, ZIP and composite matching.');
})()
