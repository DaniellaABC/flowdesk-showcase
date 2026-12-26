const lt=tr;
let dataSheets=[],mode='merge',group='',amount='',factor='',dedup=false,loading=false,exampleMode=false;
const clearData=()=>{dataSheets=[];matchCols=[];refIndex=-1;group=amount=factor='';dedup=exampleMode=false};
const msg=(z,e,f,k)=>lt(z,e,f,k);
const rownum=()=>msg('表头行','Header row','Ligne de titres','머리글 행');
const amountTxt=()=>msg('数值列','Value column','Colonne de valeurs','값 열');
const groupTxt=()=>msg('分组列','Group by','Regrouper par','그룹 기준');
const option=(v,t,b)=>'<option value="'+h(v)+'" '+(b?'selected':'')+'>'+h(t)+'</option>';
function resetSheet(s,i){
 s.idx=i;
 s.names=Array.from(s.rows[i]||[],v=>String(v??'').trim());
 s.use=s.names.map(Boolean)
}
function fields(){
 const cols=new Set();
 for(const s of dataSheets)if(s.on)s.names.forEach((key,i)=>{if(s.use[i]&&key.trim())cols.add(key.trim())});
 return [...cols]
}
let matchCols=[],refIndex=-1;
function matchSheets(){
 const active=dataSheets.filter(s=>s.on),ref=dataSheets[refIndex];
 if(active.length<2||!ref?.on)fail(tr('请启用至少两张表，并选定对照表。','Enable at least two sheets and select a reference.','Activez deux feuilles et choisissez la référence.','두 개 이상의 시트와 참조 시트를 선택하세요.'));
 const keys=commonKeys();
 if(!matchCols.length||matchCols.some(k=>!keys.includes(k)))fail(tr('请选择匹配字段。若没有共同列，请统一列名。','Select a common key. Rename headers first if needed.','Sélectionnez une clé commune. Alignez les titres au besoin.','공통 열을 선택하세요. 필요하면 열 이름을 통일하세요.'));
 const names=s=>s.names.filter((n,i)=>s.use[i]).map(n=>n.trim());
 const extras=names(ref).filter(n=>!matchCols.includes(n));
 if(!extras.length)fail(tr('请在对照表中保留要补充的列。','Include at least one additional reference field.','Gardez un autre champ dans la référence.','가져올 참조 열을 선택하세요.'));
 const sources=active.filter(s=>s!==ref),base=[...new Set(sources.flatMap(names))],tags=new Set(base);
 const uniqueName=name=>{while(tags.has(name))name='＋'+name;tags.add(name);return name};
 const cols=[...base,...extras.map(uniqueName),uniqueName(tr('匹配状态','Status','Statut','매칭 상태'))];
 const map=new Map(),rows=[],seen=new Set();let raw=0,dropped=0,unmatched=0,missing=0;
 for(const s of [ref,...sources]){
  const keys=names(s),idx=new Map();
  s.names.forEach((n,i)=>{if(s.use[i])idx.set(n.trim(),i)});
  if(idx.has('')||idx.size!==keys.length)fail(s.name+' · '+tr('列名重复或为空','Duplicate or empty field','Titre vide ou en double','열 이름이 없거나 중복됨'));
  if(s!==ref)missing+=base.length-keys.length;
  s.rows.forEach((r,i)=>{
   if(i<=s.idx||!keys.some(c=>nonempty(r[idx.get(c)])))return;
   const parts=matchCols.map(c=>String(r[idx.get(c)]??'').trim()),blank=parts.includes(''),key=JSON.stringify(parts);
   if(s===ref){
    if(blank||map.has(key))fail(s.file+' / '+s.name+' / '+(i+1)+' · '+tr('对照表匹配值为空或重复，无法唯一匹配。','Blank or duplicate reference key.','Clé vide ou répétée dans la référence.','참조 키가 비어 있거나 중복됩니다.'));
    map.set(key,extras.map(c=>r[idx.get(c)]??''));return
   }
   if(++raw*cols.length>250000)cap();
   const a=base.map(c=>r[idx.get(c)]??'');
   if(dedup){const id=JSON.stringify(a);if(seen.has(id)){dropped++;return}seen.add(id)}
   const v=map.get(key);if(!v)unmatched++;
   rows.push([...a,...(v||extras.map(()=>'')),v?tr('已匹配','Matched','Trouvé','일치'):tr('未匹配','Unmatched','Introuvable','불일치')])
  })
 }
 if(!rows.length||!map.size)fail(tr('主表或对照表没有数据。','No source or reference rows.','Données manquantes.','원본 또는 참조 데이터가 없습니다.'));
 return {tables:[{name:'Data',cols,rows}],raw,dropped,missing,unmatched}
}
function commonKeys(){
 return fields().filter(k=>dataSheets.filter(s=>s.on).every(s=>s.names.some((n,i)=>s.use[i]&&n.trim()===k)))
}
function splitTables({cols,rows}){
 const index=cols.indexOf(group),groups=new Map();
 if(index<0)fail(tr('请选择拆分列。','Select the split column.','Choisissez la colonne.','분할 열을 선택하세요.'));
 for(const row of rows){
  const key=String(row[index]).trim();
  if(!key)fail(tr('拆分列有空白值，请补齐。','Fill blank split values first.','Complétez les valeurs de séparation.','분할 열의 빈 값을 채우세요.'));
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(row);
  if(groups.size>100)fail(tr('一次最多拆成 100 份。','Up to 100 files per ZIP.','100 fichiers au maximum.','최대 100개까지 가능합니다.'));
 }
 return [...groups].map(([v,items],i)=>({file:String(i+1).padStart(3,'0')+'_'+Array.from(v.replace(/[<>:"\/\\|?*\x00-\x1f]/g,'_')).slice(0,60).join('')+'.xlsx',name:'Data',cols,rows:items}))
}
async function saveGroups(groups){
 const entries=[];
 for(const part of groups)entries.push([part.file,new Uint8Array(await toXlsx([part]).arrayBuffer())]);
 return zipStore(entries)
}

function calculateLite(){
 if(mode==='lookup')return matchSheets();
 const cols=fields(),list=dataSheets.filter(s=>s.on);
 if(!list.length||!cols.length)fail(lt('选择工作表和字段。','Select sheets and columns.','Sélectionnez les feuilles et les champs.','시트와 열을 선택하세요.'));
 const seen=new Set(),rows=[],sums=new Map();let dropped=0,missing=0,raw=0;
 for(const s of list){
  const mapping=new Map();
  if(!s.rows[s.idx])fail(s.file+' · '+rownum());
  s.names.forEach((v,i)=>{
   if(!s.use[i])return;
   const key=v.trim();if(!key||mapping.has(key))fail(s.name+' · '+lt('列名重复或为空','Duplicate or empty column name','Colonne vide ou en double','열 이름이 중복되거나 비어 있습니다.')+' '+key);
   mapping.set(key,i)
  });
  if(!mapping.size)fail(s.name+' · '+lt('至少保留一列。','Select at least one field.','Choisissez une colonne.','열을 선택하세요.'));
  missing+=cols.length-mapping.size;
  if(mode==='sum'){
   if(!group||!amount||group===amount||[group,amount,...(factor?[factor]:[])].some(k=>!mapping.has(k)))fail(s.file+' / '+s.name+' · '+lt('请在各表匹配分组列和数值列，分组与数值需不同。','Map group and value to distinct fields in every sheet.','Associez deux champs distincts dans chaque feuille.','모든 시트에서 그룹과 값에 서로 다른 열을 지정하세요.'))
  }
  s.rows.forEach((r,i)=>{
   if(i<=s.idx||!r?.some(nonempty))return;
   const a=cols.map(c=>r[mapping.get(c)]??'');
   if(!a.some(nonempty))return;
   if(++raw*cols.length>250000)cap();
   if(dedup){const k=JSON.stringify(a);if(seen.has(k)){dropped++;return}seen.add(k)}
   rows.push(a);
   if(mode!=='sum')return;
   const where=s.file+' / '+s.name+' / '+(i+1)+' · ';
   const key=r[mapping.get(group)];
   if(!nonempty(key))fail(where+group+' · '+lt('分组为空','Blank group','Groupe vide','빈 그룹'));
   const read=k=>{
    const v=String(r[mapping.get(k)]??'').trim();
    if(!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(v)||!Number.isFinite(+v))fail(where+k+' · '+lt('缺值或非数字','Missing or nonnumeric','Nombre manquant ou invalide','값 누락 또는 숫자 아님'));
    return +v
   };
   const v=(sums.get(key)||0)+read(amount)*(factor?read(factor):1);
   if(!Number.isFinite(v)||Math.abs(v)>Number.MAX_SAFE_INTEGER)fail(where+' ± 2⁵³');
   sums.set(key,v)
  })
 }
 if(!rows.length)fail(lt('所选范围没有数据。','No data in this range.','Aucune donnée.','데이터가 없습니다.'));
 const detail={name:'Data',cols,rows};
 const tables=mode==='sum'?[{name:'Summary',cols:[group,'Σ '+amount+(factor?' × '+factor:'')],rows:[...sums].map(([k,v])=>[k,+v.toPrecision(15)])},detail]:[detail];
 return {tables,missing,dropped,raw,groups:mode==='split'?splitTables(detail):null}
}
function showProblem(e){const x=byId('notice');if(x){x.hidden=false;x.textContent=e.message||String(e)}}
async function readBatch(files,demo){
 if(loading||!files.length)return;
 if(dataSheets.length&&!confirm(lt('用新批次替换当前工作区？','Replace the current batch?','Remplacer les données actuelles ?','현재 자료를 교체할까요?')))return;
 loading=true;
 const box=byId('notice');box.hidden=false;box.textContent=lt('正在本机读取…','Reading locally…','Lecture locale…','읽는 중…');
 let name='';
 try{
  if(files.length>16||files.reduce((v,f)=>v+f.size,0)>12e6)cap();
  let batch=[],total=0;
  for(const file of files){
   name=file.name;if(!file.size)fail();
   const sheets=await parseBook(file);if(!sheets.length)fail();
   sheets.forEach((s,i)=>{
    total+=s.rows.reduce((t,r)=>t+r.length,0);if(total>250000||batch.length>=48)cap();
    s.file=file.name;s.on=i===0;
    const idx=s.rows.findIndex(r=>r?.some(nonempty));if(idx<0)fail();
    resetSheet(s,idx);batch.push(s)
   })
  }
  clearData();dataSheets=batch;exampleMode=demo;
  if(demo==='review')dedup=true;
  if(demo){group='Team';amount='Hours';factor='Rate';matchCols=['Team']}
  renderLite()
 }catch(e){showProblem(new Error(name+' · '+e.message+(dataSheets.length?lt('。新批次未导入，当前结果仍属于上一次。',' Previous batch retained.',' Lot précédent conservé.',' 이전 자료가 유지됩니다.') : '')))}
 finally{loading=false}
}
function reviewWorkbook(tables,groups,unmatched){
 const sheet=tables[0],dialog=document.createElement('dialog');
 dialog.className='exportReview';
 dialog.setAttribute('aria-labelledby','reviewTitle');
 const copy=!groups&&!unmatched;
 const ip=lt('已逐行核对数据和收件人','I checked the rows and recipients','J’ai vérifié les lignes et les destinataires','모든 행과 수신자를 확인했습니다');
 const title=groups?lt('核对批量文件','Review batch','Vérifier les fichiers','일괄 파일 확인'):lt('核对导出范围','Review your export','Vérifier l’export','내보낼 범위 확인');
 const internal=groups?'ZIP':lt('完整工作簿','Full workbook','Classeur complet','전체 통합 문서');
 const intro=copy?lt('勾选副本需要的列。只导出首张结果表的所选列，保留所有结果行，内容不会自动脱敏。','Choose columns for a single-sheet copy. All rows from the first result sheet are included. Values are not masked.','Sélectionnez les colonnes du premier tableau. Toutes ses lignes seront incluses, sans masquage.','첫 결과표에서 필요한 열을 선택하세요. 모든 행이 포함되며 값은 가려지지 않습니다.'):
 groups?lt('压缩包保留分组文件名和各组明细。','The archive includes group names and detailed rows.','L’archive inclut les noms des groupes et leurs données.','압축 파일에 그룹 이름과 상세 내역이 포함됩니다.'):
 lt('请先处理未匹配的记录，再导出选列副本。仍可下载完整工作簿供内部核对。','Resolve unmatched rows before making a selected copy. The full workbook remains available for review.','Corrigez les lignes sans correspondance avant de choisir les colonnes. Le classeur complet reste disponible pour vérification.','일치하지 않는 행을 먼저 확인하세요. 검토용 전체 파일은 다운로드할 수 있습니다.');
 const fields=copy?sheet.cols.map((name,i)=>'<label><input type="checkbox" data-result-col="'+i+'"> '+h(name)+'</label>').join(''):'';
 dialog.innerHTML='<h2 id="reviewTitle">'+h(title)+'</h2><p>'+h(intro)+'</p>'+
  (copy?'<section class="chooseCols">'+fields+'</section>':'')+
  '<p class="fullInfo">'+h(lt('完整导出包含全部结果和明细，请仅供内部核对。','Full exports include all results and detail rows for internal review.','L’export complet inclut les résultats et les détails pour un usage interne.','전체 파일에는 내부 검토용 결과와 상세 내역이 모두 포함됩니다.'))+'</p>'+
  '<label><input type="checkbox" id="reviewOK"> '+h(ip)+'</label><div class="actions">'+
  (copy?'<button id="saveCopy" class="primary" disabled>'+h(lt('导出选列副本','Save selected columns','Exporter la sélection','선택 열 저장'))+'</button>':'')+
  '<button id="saveAll" disabled>'+h(internal)+'</button><button id="closeExport">'+h(lt('取消','Cancel','Annuler','취소'))+'</button></div>';
 document.body.appendChild(dialog);
 const ack=byId('reviewOK'),full=byId('saveAll'),selected=byId('saveCopy'),sample=exampleMode;
 const chosen=()=>Array.from(dialog.querySelectorAll('[data-result-col]:checked'),n=>Number(n.dataset.resultCol));
 dialog.onchange=e=>{
  if(e.target!==ack)ack.checked=false;
  full.disabled=!ack.checked;
  if(selected)selected.disabled=!ack.checked||!chosen().length
 };
 const close=()=>dialog.close();
 dialog.onclose=()=>{window.removeEventListener('hashchange',close);dialog.remove()};
 window.addEventListener('hashchange',close);
 byId('closeExport').onclick=close;
 if(selected)selected.onclick=()=>{
  const keys=chosen();
  if(!keys.length||!ack.checked)return;
  const take=row=>keys.map(i=>row[i]);
  try{save(toXlsx([{name:'Data',cols:take(sheet.cols),rows:sheet.rows.map(take)}]),'FlowDesk_Selected.xlsx');close()}
  catch(e){close();showProblem(e)}
 };
 full.onclick=async()=>{
  if(!ack.checked)return;
  close();
  try{if(groups)save(await saveGroups(groups),'FlowDesk.zip');
      else save(toXlsx(tables),'FlowDesk_'+(sample?'Example':'Results')+'.xlsx')}
  catch(e){showProblem(e)}
 };
 dialog.showModal();
 byId('closeExport').focus()
}

function liteOutput(){
 const out=byId('output'),btn=byId('downloadLite');
 if(!out||!btn)return;
 btn.disabled=true;btn.onclick=null;btn.textContent=mode==='split'?'↓ ZIP':'↓ Excel';
 try{
  const {tables,missing,dropped,raw,groups,unmatched}=calculateLite(),t=tables[0];
  out.innerHTML='<div class="score"><b>'+raw+'</b> '+lt('输入行','input rows','lignes lues','입력 행')+'　<b>'+t.rows.length+'</b> '+lt('结果行','output rows','lignes obtenues','결과 행')+(dedup?'　−'+dropped+' '+lt('重复','duplicates','doublons','중복'):'')+'</div>'+
   (groups?'<p>ZIP · '+groups.length+' × Excel</p>'+tbl([lt('文件名','File name','Fichier','파일명'),lt('行数','Rows','Lignes','행 수')],groups.map(g=>[g.file,g.rows.length]))+'<br>':'')+
   (unmatched!==undefined?'<p class="'+(unmatched?'warn':'')+'">'+lt('未匹配（保留在结果中）','Unmatched (kept in output)','Sans correspondance (conservées)','불일치 (결과에 포함)')+' · '+unmatched+'</p>':'')+
   (missing?'<p class="warn">'+lt('各表所选列不一致，缺少的字段会留空。可将同义列改成相同名称。','Missing columns will be blank. Rename equivalent fields to match.','Colonnes absentes laissées vides. Harmonisez les noms.','없는 열은 공란으로 남습니다. 같은 항목의 이름을 맞추세요.')+'</p>':'')+
   tables.map((t,i)=>{const grid=tbl(t.cols,t.rows.slice(0,12));return i?'<details><summary>Data · '+t.rows.length+'</summary>'+grid+'</details>':grid}).join('')+'<p>'+lt('预览前 12 行，下载含全部结果。','Preview of up to 12 rows. Download includes every row.','Aperçu limité à 12 lignes. Le fichier contient toutes les lignes.','미리보기는 최대 12행입니다. 파일에는 전체 결과가 포함됩니다.')+'</p>';
  btn.disabled=false;btn.onclick=()=>reviewWorkbook(tables,groups,unmatched)
 }catch(e){out.innerHTML='<p class="warn">'+h(e.message)+'</p>'}
}
function liteRules(){
 const keys=fields(),picker=(id,label,val,none)=>'<label>'+label+'<select id="'+id+'">'+option('',none||'—',!keys.includes(val))+keys.map(k=>option(k,k,k===val)).join('')+'</select></label>';
 if(!keys.includes(group))group='';if(!keys.includes(amount))amount='';if(!keys.includes(factor))factor='';
 const active=dataSheets.map((s,i)=>s.on?i:-1).filter(i=>i>=0);
 if(!active.includes(refIndex))refIndex=active.at(-1)??-1;
 const keysInAll=commonKeys();matchCols=matchCols.filter(k=>keysInAll.includes(k));
 byId('rules').innerHTML=
 (mode==='lookup'?'<label>'+tr('对照表','Reference sheet','Feuille de référence','참조 시트')+'<select id="reference">'+active.map(i=>option(i,dataSheets[i].file+' / '+dataSheets[i].name,i===refIndex)).join('')+'</select></label><p>'+tr('按共同列精确匹配，忽略首尾空格。其他已选表为主数据。','Match shared fields exactly, trimming outer spaces. Other sheets supply the main rows.','Clés communes exactes, sans espaces extérieurs. Les autres feuilles fournissent les données.','양쪽 공백을 뺀 공통 열이 정확히 일치해야 합니다. 나머지 시트가 원본입니다.')+'</p><div class="actions">'+keysInAll.map((k,i)=>'<label><input type="checkbox" data-match="'+i+'" '+(matchCols.includes(k)?'checked':'')+'>'+h(k)+'</label>').join('')+'</div>':'')+
 (mode==='split'?picker('grp',tr('拆分列','Split by','Séparer par','분할 기준'),group):'')+
 (mode==='sum'?'<div class="pickers">'+picker('grp',groupTxt(),group)+picker('amt',amountTxt(),amount)+picker('fac',lt('乘数列（可选）','Multiply by (optional)','Multiplicateur facultatif','곱할 열 (선택)'),factor,'× 1')+'</div>':'')+
 '<label class="tick"><input id="unique" type="checkbox" '+(dedup?'checked':'')+'>'+lt('仅保留所选字段完全相同的首行','Keep the first of identical selected rows','Conserver la première ligne identique','선택한 값이 같은 행은 첫 행만 유지')+'</label>';
 if(mode==='lookup'){
  byId('reference').onchange=e=>{refIndex=+e.target.value;liteOutput()};
  for(const el of document.querySelectorAll('[data-match]'))el.onchange=()=>{
   matchCols=Array.from(document.querySelectorAll('[data-match]:checked'),x=>keysInAll[+x.dataset.match]);liteOutput()
  }
 }
 for(const id of ['grp','amt','fac','unique']){
  const x=byId(id);if(!x)continue;
  x.onchange=()=>{if(id==='grp')group=x.value;if(id==='amt')amount=x.value;if(id==='fac')factor=x.value;if(id==='unique')dedup=x.checked;liteOutput()}
 }
 liteOutput()
}
function renderLite(){
 const x=byId('lite'),present=dataSheets.length>0;
 x.innerHTML='<div class="lhead"><div><div class="kicker">FLOWDESK　/　LITE</div><h1>'+featureNames()[page]+'</h1></div><span class="local">● '+lt('文件只在浏览器内处理','Processed in this browser','Traitement dans le navigateur','브라우저에서만 처리')+'</span></div>'+
 '<div class="actions" id="modes">'+['tool','lookup','sum','split'].map(k=>'<button data-mode="'+k+'" aria-pressed="'+(page===k)+'">'+featureNames()[k]+'</button>').join('')+'</div><p>'+descriptions()[page]+'</p>'+
 '<div class="drop" id="drop"><div><strong>'+lt('拖入 Excel 或 CSV 文件','Drop Excel or CSV files here','Déposez vos fichiers Excel ou CSV','Excel 또는 CSV 파일을 끌어 놓으세요')+'</strong><p>.xlsx　/　UTF-8 CSV　·　'+lt('最多 16 份，合计 12 MB','Up to 16 files, 12 MB total','16 fichiers, 12 Mo au total','최대 16개, 총 12MB')+'</p></div><div class="actions"><input id="picker" type="file" accept=".xlsx,.csv" multiple hidden><button class="primary" id="openLite">'+(present?lt('更换批次','Replace batch','Remplacer','자료 교체'):lt('选择文件','Choose files','Choisir','파일 선택'))+'</button><button id="sample">'+lt('试用示例','Try sample','Essayer','예제 실행')+'</button>'+(mode==='lookup'?'<button id="reviewSample">'+lt('试用异常示例','Try a mismatch','Tester un écart','불일치 예제')+'</button>':'')+(present?'<button id="resetLite">'+lt('清空','Clear','Effacer','초기화')+'</button>':'')+'</div></div><div role="alert" class="warn" hidden id="notice"></div>'+
 (present?'<div class="litegrid"><div class="pane"><h2>01　'+lt('选择表与列','Sheets & columns','Feuilles et colonnes','시트와 열')+'</h2><p>'+lt('默认每份文件的首张非空可见表。展开可调整表头行和统一列名。','First visible nonempty sheet per file. Expand to edit headers and column names.','Première feuille visible non vide. Dépliez pour modifier les titres.','첫 번째 비어 있지 않은 표시 시트가 기본입니다. 펼쳐서 열 이름을 맞추세요.')+'</p><div id="sheetList"></div></div><div class="pane"><div class="lhead"><h2>02　'+lt('核对结果','Review output','Résultat','결과 확인')+'</h2><button id="downloadLite" class="primary" disabled>↓　.xlsx</button></div><div id="rules"></div><div id="output" aria-live="polite"></div></div></div>':
 '<div class="road">'+lt('01　选择文件|02　选择列及处理方式|03　预览并下载','01　Choose files|02　Align column names|03　Review and export','01　Choisir les fichiers|02　Aligner les colonnes|03　Vérifier et exporter','01　파일 선택|02　열 이름 정리|03　검토 후 다운로드').split('|').map(x=>'<b>'+x+'</b>').join('')+'</div>')+
 '<div class="note">'+lt('适用于普通明细表，含隐藏行。读取原始值和已缓存公式结果，日期可能显示为序号，编号前导零请存为文本。合并单元格不自动填充。建议先用脱敏副本，下载前核对行数与合计。','Use simple tables. Hidden rows count. Reads raw values and cached formula results. Dates may appear as serials. Store IDs as text. Merged cells are not filled down. Test with sanitized copies and verify totals.','Tableaux simples, lignes masquées incluses. Valeurs brutes et résultats en cache. Dates parfois numériques. Conservez les codes en texte. Cellules fusionnées non recopiées. Testez sur des copies anonymisées et vérifiez les totaux.','숨김 행을 포함하며 원본 값과 저장된 수식 결과를 읽습니다. 날짜는 일련번호로 보일 수 있습니다. 코드는 텍스트로 저장하세요. 병합된 값은 채우지 않습니다. 민감 정보를 제거한 사본으로 합계를 확인하세요.')+'</div>';
 const picker=byId('picker');byId('openLite').onclick=()=>picker.click();picker.onchange=()=>{const a=[...picker.files];picker.value='';readBatch(a,false)};
 byId('drop').ondragover=e=>e.preventDefault();byId('drop').ondrop=e=>{e.preventDefault();readBatch([...e.dataTransfer.files],false)};
 byId('sample').onclick=()=>readBatch(demoFiles(mode),true);
 if(mode==='lookup')byId('reviewSample').onclick=()=>readBatch(demoFiles('review'),'review');
 for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{location.hash=b.dataset.mode};
 if(!present)return;
 byId('resetLite').onclick=()=>{if(!loading){clearData();renderLite()}};
 dataSheets.forEach((s,i)=>{
  const node=document.createElement('div');node.className='source';
  function update(expanded){
   node.innerHTML='<div class="sourceTop"><input type="checkbox" aria-label="'+h(s.name)+'" '+(s.on?'checked':'')+'><details '+(expanded?'open':'')+'><summary>'+h(s.file)+'　/　'+h(s.name)+'</summary><label>'+rownum()+' <input type="number" min="1" max="'+s.rows.length+'" value="'+(s.idx+1)+'"></label><div class="fields">'+s.names.map((n,j)=>'<div><input aria-label="'+cellLetter(j+1)+'" type="checkbox" '+(s.use[j]?'checked':'')+'><span>'+cellLetter(j+1)+'</span><input aria-label="'+cellLetter(j+1)+'" type="text" maxlength="100" value="'+h(n)+'"></div>').join('')+'</div></details></div>';
   node.querySelector('input').onchange=e=>{s.on=e.target.checked;liteRules()};
   node.querySelector('input[type=number]').onchange=e=>{const k=+e.target.value;if(Number.isInteger(k)&&k>0&&k<=s.rows.length)resetSheet(s,k-1);update(true);liteRules()};
   node.querySelectorAll('.fields>div').forEach((line,j)=>{
    const [check,input]=line.querySelectorAll('input');check.onchange=()=>{s.use[j]=check.checked;liteRules()};input.oninput=()=>{s.names[j]=input.value;liteRules()}
   })
  }
  update(i===0);byId('sheetList').appendChild(node)
 });
 liteRules()
}
