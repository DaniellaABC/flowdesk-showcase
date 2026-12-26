'use strict';
const featureNames=()=>({
 guide:tr('功能指南','Explore','Découvrir','기능 안내'),
 tool:tr('选列与合并','Combine sheets','Réunir des feuilles','열 선택 및 병합'),
 lookup:tr('跨表匹配','Match columns','Faire une correspondance','시트 간 매칭'),
 sum:tr('分组与计算','Group & calculate','Regrouper et calculer','그룹별 계산'),
 split:tr('拆分文件','Split files','Séparer les fichiers','파일 분할'),
 text:tr('清理文本','Clean a list','Nettoyer une liste','목록 정리'),
 compose:tr('批量生成文案','Personalize messages','Personnaliser des messages','메시지 일괄 작성')
});
const descriptions=()=>({
 tool:tr('从多份表格中挑选需要的列，统一列名、删除重复行，导出一份 Excel。','Select the columns you need, align their names and remove duplicate rows in one workbook.','Choisissez les colonnes, harmonisez leurs noms et supprimez les doublons dans un seul classeur.','여러 파일의 열을 골라 이름을 통일하고 중복 행을 제거한 뒤 하나의 파일로 저장하세요.'),
 lookup:tr('按一个或多个相同字段从对照表补充信息，标出没有匹配的记录。','Bring in fields from a reference sheet using one or more keys. Spot unmatched rows.','Complétez vos données avec une ou plusieurs clés et repérez les lignes sans correspondance.','하나 이상의 공통 열로 정보를 가져오고 일치하지 않는 행을 확인하세요.'),
 sum:tr('按部门、项目等字段求和，也可以先将两列相乘，再按组汇总。','Total a value by team or project, or multiply two columns before adding them up.','Calculez le total par équipe ou projet, avec la possibilité de multiplier deux colonnes avant la somme.','부서나 프로젝트별 합계를 구하거나 두 열을 먼저 곱한 뒤 합산하세요.'),
 split:tr('按一列的不同取值分别生成 Excel 文件，一次下载整个压缩包。','Create one workbook per distinct value in a column and download the set as a ZIP.','Créez un classeur par valeur de colonne et téléchargez le tout dans un ZIP.','한 열의 값에 따라 파일을 나누고 ZIP으로 한 번에 다운로드하세요.'),
 text:tr('去掉空行、多余空格和重复内容。保留原顺序，或把列表连成一行。','Remove blank lines, extra spaces and duplicates. Keep the original order or join everything on one line.','Supprimez les blancs et les doublons. Gardez l’ordre ou réunissez la liste sur une seule ligne.','빈 줄, 여분의 공백과 중복을 없애고 원래 순서대로 정리하거나 한 줄로 연결하세요.'),
 compose:tr('粘贴带表头的表格，用一份模板生成多条个性化通知，复制或下载。','Paste a table with headers and turn each row into a custom message you can copy or save.','Collez un tableau avec ses titres pour créer, copier ou enregistrer un message par ligne.','머리글과 함께 표를 붙여 넣고 각 행마다 맞춤 메시지를 생성해 복사하거나 저장하세요.')
});
const icons={
 tool:'M3 4h8v6H3zM3 14h8v6H3zM14 7h3v10h-3M17 12h5',
 lookup:'M9 4H3v16h6M15 4h6v16h-6M7 12h10M14 9l3 3-3 3',
 sum:'M19 7V4H5l8 8-8 8h14v-3',
 split:'M4 12h4c5 0 3-7 8-7h5M18 2l3 3-3 3M8 12c5 0 3 7 8 7h5M18 16l3 3-3 3',
 text:'M3 5h17M3 11h11M3 17h7M13 17l3 3 6-8',
 compose:'M3 5h18v14H3zM3 6l9 7 9-7'
};
function showGuide(){
 const names=featureNames(),desc=descriptions();
 byId('story').innerHTML='<div class="kicker">'+tr('FLOWDESK　/　办公助手','FLOWDESK　/　OFFICE TOOLS','FLOWDESK　/　BUREAUTIQUE','FLOWDESK　/　사무 도구')+'</div><h1>'+tr('今天想处理什么？','What do you need to do?','Que souhaitez-vous faire ?','어떤 작업을 하시겠어요?')+'</h1><p>'+tr('选择一项功能即可开始。可以用自己的文件，也可以先试用示例。','Choose a tool to get started. Bring your own data or try a sample.','Choisissez un outil et utilisez vos données ou un exemple.','기능을 선택한 뒤 직접 데이터를 넣거나 예제를 사용해 보세요.')+'</p><div class="features">'+Object.keys(icons).map(k=>
 '<a class="feature" href="#'+k+'"><div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg><small>'+(['text','compose'].includes(k)?tr('文本','Text','Texte','텍스트'):'Excel')+'</small><span aria-hidden="true">↗</span></div><h2>'+names[k]+'</h2><p>'+desc[k]+'</p></a>').join('')+'</div>'+
 '<aside class="releaseInfo"><strong>Windows · 7.0.5</strong><span>'+h(tr('每周重复同一套操作？在桌面版保存流程，也可用配置好的本机生成式 AI 起草步骤。网页版已支持导出选列副本。','Save recurring workflows on Windows. An optional local generative AI model can draft the steps. Try selected-column exports here in Lite.','Sur Windows, enregistrez vos processus. Un modèle local d’IA générative peut proposer les étapes. Essayez l’export de colonnes dans Lite.','Windows에서 반복 작업을 저장하고 선택 사항인 로컬 생성형 AI로 단계를 제안받으세요. Lite에서도 선택한 열을 내보낼 수 있습니다.'))+'</span>'+
 '<a href="'+(lang==='zh'?'https://daniellaabc.github.io/flowdesk-showcase/download.html':'https://github.com/DaniellaABC/flowdesk-showcase/releases/latest')+'" target="_blank" rel="noopener noreferrer">'+h(tr('下载说明','Release notes','Notes de version','릴리스 정보'))+' ↗</a></aside>'
}
const drafts={text:{source:'',trim:true,blanks:true,unique:true,join:'\n'},compose:{source:'',pattern:''}};
function transformText(data,compose){
 if(!data.source.trim())return {n:0,value:''};
 if(!compose){
  let rows=data.source.replace(/\r\n?/g,'\n').split('\n');
  if(data.trim)rows=rows.map(s=>s.trim().replace(/[ \t]+/g,' '));
  if(data.blanks)rows=rows.filter(nonempty);
  if(data.unique)rows=[...new Set(rows)];
  return {n:rows.length,value:rows.join(data.join)}
 }
 const [head,...body]=csvRows(data.source);
 const names=head.map(v=>v.trim()), rows=body.filter(a=>a.some(nonempty));
 if(!rows.length||names.some(v=>!v||/[{}]/.test(v))||new Set(names).size!==names.length||rows.some(a=>a.length!==names.length))
  fail(tr('请包含不重复的表头和至少一行数据，每行列数需一致。','Include unique headers and at least one row. Check column counts.','Ajoutez des titres uniques et une ligne de données au minimum. Vérifiez le nombre de colonnes.','고유한 머리글과 한 행 이상의 데이터가 필요합니다. 열 개수도 확인하세요.'));
 const keys=[...data.pattern.matchAll(/\{([^{}]+)\}/g)].map(m=>m[1]);
 if(!keys.length||keys.some(k=>!names.includes(k))||/[{}]/.test(data.pattern.replace(/\{[^{}]+\}/g,'')))
  fail(tr('模板中请用 {列名} 引用表头。可选列','Use {Header} in your message. Available fields','Utilisez {Colonne} dans le modèle. Champs disponibles','{열 이름}을 사용하세요. 사용 가능한 열')+' · '+names.join(' / '));
 const idx=new Map(names.map((v,i)=>[v,i]));
 let length=0;
 const messages=rows.map((row,i)=>{
  const result=data.pattern.replace(/\{([^{}]+)\}/g,(_,k)=>{
   const val=row[idx.get(k)];if(!nonempty(val))fail(tr('引用值为空，数据行','Empty field in data row','Valeur vide à la ligne de données','빈 값이 있는 데이터 행')+' '+(i+1)+' · '+k);
   length+=val.length;if(length>2000000)cap();return val
  });
  length+=result.length;if(length>4000000)cap();return result
 });
 return {n:messages.length,value:messages.join('\n\n')}
}
function showText(){
 const compose=page==='compose',d=drafts[page],name=featureNames();
 const check=(key,title)=>'<label><input type="checkbox" id="'+key+'" '+(d[key]?'checked':'')+'>'+title+'</label>';
 const prompt=compose?tr('粘贴表格，第一行是列名','Paste a table with headers','Coller un tableau avec titres','머리글을 포함한 표 붙여넣기'):tr('每行一条','One entry per line','Une entrée par ligne','한 줄에 한 항목');
 byId('textDesk').innerHTML='<div class="lhead"><h1>'+name[page]+'</h1><div class="actions">'+['text','compose'].map(k=>'<button data-route="'+k+'" aria-pressed="'+(page===k)+'">'+name[k]+'</button>').join('')+'</div></div><p>'+descriptions()[page]+'</p><div class="deskgrid"><div class="pane"><div class="lhead"><h2>'+prompt+'</h2><button id="tryText">'+tr('试用示例','Try sample','Essayer','예제 실행')+'</button></div><textarea id="source" maxlength="500000" spellcheck="false" rows="7" aria-label="'+prompt+'"></textarea>'+
 (compose?'<label for="pattern">'+tr('文案模板','Message template','Modèle de message','메시지 템플릿')+' · {'+tr('列名','Header','Colonne','열 이름')+'}</label><textarea id="pattern" maxlength="3000" rows="3"></textarea>':
 '<div class="actions">'+check('trim',tr('整理空格','Trim spaces','Espaces','공백 정리'))+check('blanks',tr('去空行','Skip blanks','Ôter les vides','빈 줄 삭제'))+check('unique',tr('去重','Deduplicate','Dédupliquer','중복 제거'))+'</div><label>'+tr('分隔符','Separator','Séparateur','구분자')+'<select id="join">'+[tr('换行','New line','Nouvelle ligne','줄바꿈'),',　',' /　',' |　'].map((v,i)=>option(i,v,d.join===['\n',', ',' / ',' | '][i])).join('')+'</select></label>')+
 '<button id="emptyText">'+tr('清空','Clear','Effacer','초기화')+'</button></div><div class="pane"><h2>'+tr('结果','Result','Résultat','결과')+'　<span id="count"></span></h2><p id="problem" role="alert" class="warn" hidden></p><textarea readonly id="result" rows="11" aria-label="'+tr('结果','Result','Résultat','결과')+'"></textarea><div class="actions"><button class="primary" id="copyText"></button><button id="saveText">↓ TXT</button></div></div></div>';
 for(const el of document.querySelectorAll('[data-route]'))el.onclick=()=>location.hash=el.dataset.route;
 const copy=byId('copyText'),download=byId('saveText'),result=byId('result'),problem=byId('problem');
 function render(){
  problem.hidden=true;result.value='';txt('count','');
  try{const out=transformText(d,compose);result.value=out.value;if(out.n)txt('count',out.n)}catch(e){problem.textContent=e.message;problem.hidden=false}
  download.disabled=copy.disabled=!result.value;copy.textContent=tr('复制全部','Copy all','Tout copier','전체 복사')
 }
 for(const key of ['source','pattern','trim','blanks','unique','join']){
  const el=byId(key);if(!el)continue;
  if(el.tagName==='TEXTAREA')el.value=d[key];
  el.oninput=()=>{d[key]=el.type==='checkbox'?el.checked:key==='join'?['\n',', ',' / ',' | '][+el.value]:el.value;render()}
 }
 byId('emptyText').onclick=()=>{d.source=d.pattern='';showText()};
 byId('tryText').onclick=()=>{
  if((d.source||d.pattern)&&!confirm(tr('替换当前内容？','Replace your text?','Remplacer le texte ?','기존 텍스트를 교체할까요?')))return;
  d.source=compose?'Name\tTopic\nAlex\t'+tr('创意分享','Design','Design','디자인')+'\nMina\t'+tr('市场调研','Research','Étude','리서치'):'  Alex  \nMina\n\nAlex\n  Jo   Lee';
  if(compose)d.pattern=tr('{Name}，你好！感谢你报名参加「{Topic}」活动。','Hi {Name}, thanks for joining the {Topic} session!','Bonjour {Name}, merci de participer à l’atelier « {Topic} ».','{Name} 님, {Topic} 세션에 참여해 주셔서 감사합니다.');
  showText()
 };
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(result.value);copy.textContent=tr('已复制','Copied','Copié','복사됨')}catch{result.select();copy.textContent='Ctrl + C / ⌘ C'}};
 download.onclick=()=>save('\ufeff'+result.value,'FlowDesk_'+page+'.txt');render()
}
