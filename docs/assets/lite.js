const lt=tr;
let dataSheets=[],mode='merge',group='',amount='',factor='',dedup=false,loading=false,exampleMode=false;
const clearData=()=>{dataSheets=[];mode='merge';group=amount=factor='';dedup=exampleMode=false};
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
function calculateLite(){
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
 return {tables,missing,dropped,raw}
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
  if(demo){mode='sum';group='Item';amount='Qty';factor='Usage'}
  renderLite()
 }catch(e){showProblem(new Error(name+' · '+e.message+(dataSheets.length?lt('。新批次未导入，当前结果仍属于上一次。',' Previous batch retained.',' Lot précédent conservé.',' 이전 자료가 유지됩니다.') : '')))}
 finally{loading=false}
}
function liteOutput(){
 const out=byId('output'),btn=byId('downloadLite');
 if(!out||!btn)return;
 btn.disabled=true;btn.onclick=null;
 try{
  const {tables,missing,dropped,raw}=calculateLite(),t=tables[0];
  out.innerHTML='<div class="score"><b>'+raw+'</b> '+lt('输入行','input rows','lignes lues','입력 행')+'　<b>'+t.rows.length+'</b> '+lt('结果行','output rows','lignes obtenues','결과 행')+(dedup?'　−'+dropped+' '+lt('重复','duplicates','doublons','중복'):'')+'</div>'+
   (missing?'<p class="warn">'+lt('各表所选列不一致，缺少的字段会留空。可将同义列改成相同名称。','Missing columns will be blank. Rename equivalent fields to match.','Colonnes absentes laissées vides. Harmonisez les noms.','없는 열은 공란으로 남습니다. 같은 항목의 이름을 맞추세요.')+'</p>':'')+
   tables.map((t,i)=>{const grid=tbl(t.cols,t.rows.slice(0,12));return i?'<details><summary>Data · '+t.rows.length+'</summary>'+grid+'</details>':grid}).join('')+'<p>'+lt('预览前 12 行，下载含全部结果。','Preview of up to 12 rows. Download includes every row.','Aperçu limité à 12 lignes. Le fichier contient toutes les lignes.','미리보기는 최대 12행입니다. 파일에는 전체 결과가 포함됩니다.')+'</p>';
  btn.disabled=false;btn.onclick=()=>{try{save(toXlsx(tables),'FlowDesk_'+(exampleMode?'Example':'Results')+'.xlsx')}catch(e){showProblem(e)}}
 }catch(e){out.innerHTML='<p class="warn">'+h(e.message)+'</p>'}
}
function liteRules(){
 const keys=fields(),picker=(id,label,val,none)=>'<label>'+label+'<select id="'+id+'">'+option('',none||'—',!keys.includes(val))+keys.map(k=>option(k,k,k===val)).join('')+'</select></label>';
 if(!keys.includes(group))group='';if(!keys.includes(amount))amount='';if(!keys.includes(factor))factor='';
 byId('rules').innerHTML='<div class="actions">'+['merge','sum'].map((v,i)=>'<button data-mode="'+v+'" aria-pressed="'+(mode===v)+'">'+(i?lt('分组汇总','Group & sum','Regrouper','그룹별 합계'):lt('合并明细','Merge rows','Fusionner','행 합치기'))+'</button>').join('')+'</div>'+
 (mode==='sum'?'<div class="pickers">'+picker('grp',groupTxt(),group)+picker('amt',amountTxt(),amount)+picker('fac',lt('乘数列（可选）','Multiply by (optional)','Multiplicateur facultatif','곱할 열 (선택)'),factor,'× 1')+'</div>':'')+
 '<label class="tick"><input id="unique" type="checkbox" '+(dedup?'checked':'')+'>'+lt('仅保留所选字段完全相同的首行','Keep the first of identical selected rows','Conserver la première ligne identique','선택한 값이 같은 행은 첫 행만 유지')+'</label>';
 for(const b of document.querySelectorAll('[data-mode]'))b.onclick=()=>{mode=b.dataset.mode;liteRules()};
 for(const id of ['grp','amt','fac','unique']){
  const x=byId(id);if(!x)continue;
  x.onchange=()=>{if(id==='grp')group=x.value;if(id==='amt')amount=x.value;if(id==='fac')factor=x.value;if(id==='unique')dedup=x.checked;liteOutput()}
 }
 liteOutput()
}
function renderLite(){
 const x=byId('lite'),present=dataSheets.length>0;
 x.innerHTML='<div class="lhead"><div><div class="kicker">FLOWDESK　/　LITE</div><h1>'+lt('多表合并助手','Merge your spreadsheets','Fusionnez vos tableaux','엑셀 파일 합치기')+'</h1></div><span class="local">● '+lt('文件只在浏览器内处理','Processed in this browser','Traitement dans le navigateur','브라우저에서만 처리')+'</span></div>'+
 '<div class="drop" id="drop"><div><strong>'+lt('拖入 Excel 或 CSV 文件','Drop Excel or CSV files here','Déposez vos fichiers Excel ou CSV','Excel 또는 CSV 파일을 끌어 놓으세요')+'</strong><p>.xlsx　/　UTF-8 CSV　·　'+lt('最多 16 份，合计 12 MB','Up to 16 files, 12 MB total','16 fichiers, 12 Mo au total','최대 16개, 총 12MB')+'</p></div><div class="actions"><input id="picker" type="file" accept=".xlsx,.csv" multiple hidden><button class="primary" id="openLite">'+(present?lt('更换批次','Replace batch','Remplacer','자료 교체'):lt('选择文件','Choose files','Choisir','파일 선택'))+'</button><button id="sample">'+lt('试用示例','Try sample','Essayer','예제 실행')+'</button>'+(present?'<button id="resetLite">'+lt('清空','Clear','Effacer','초기화')+'</button>':'')+'</div></div><div role="alert" class="warn" hidden id="notice"></div>'+
 (present?'<div class="litegrid"><div class="pane"><h2>01　'+lt('选择表与列','Sheets & columns','Feuilles et colonnes','시트와 열')+'</h2><p>'+lt('默认每份文件的首张非空可见表。展开可调整表头行和统一列名。','First visible nonempty sheet per file. Expand to edit headers and column names.','Première feuille visible non vide. Dépliez pour modifier les titres.','첫 번째 비어 있지 않은 표시 시트가 기본입니다. 펼쳐서 열 이름을 맞추세요.')+'</p><div id="sheetList"></div></div><div class="pane"><div class="lhead"><h2>02　'+lt('核对结果','Review output','Résultat','결과 확인')+'</h2><button id="downloadLite" class="primary" disabled>↓　.xlsx</button></div><div id="rules"></div><div id="output" aria-live="polite"></div></div></div>':
 '<div class="road">'+lt('01　选择多份表格|02　勾选列、统一表头|03　合并或计算后下载','01　Choose files|02　Align column names|03　Review and export','01　Choisir les fichiers|02　Aligner les colonnes|03　Vérifier et exporter','01　파일 선택|02　열 이름 정리|03　검토 후 다운로드').split('|').map(x=>'<b>'+x+'</b>').join('')+'</div>')+
 '<div class="note">'+lt('适用于普通明细表，含隐藏行。读取原始值和已缓存公式结果，日期可能显示为序号，编号前导零请存为文本。合并单元格不自动填充。建议先用脱敏副本，下载前核对行数与合计。','Use simple tables. Hidden rows count. Reads raw values and cached formula results. Dates may appear as serials. Store IDs as text. Merged cells are not filled down. Test with sanitized copies and verify totals.','Tableaux simples, lignes masquées incluses. Valeurs brutes et résultats en cache. Dates parfois numériques. Conservez les codes en texte. Cellules fusionnées non recopiées. Testez sur des copies anonymisées et vérifiez les totaux.','숨김 행을 포함하며 원본 값과 저장된 수식 결과를 읽습니다. 날짜는 일련번호로 보일 수 있습니다. 코드는 텍스트로 저장하세요. 병합된 값은 채우지 않습니다. 민감 정보를 제거한 사본으로 합계를 확인하세요.')+'</div>';
 const picker=byId('picker');byId('openLite').onclick=()=>picker.click();picker.onchange=()=>{const a=[...picker.files];picker.value='';readBatch(a,false)};
 byId('drop').ondragover=e=>e.preventDefault();byId('drop').ondrop=e=>{e.preventDefault();readBatch([...e.dataTransfer.files],false)};
 byId('sample').onclick=()=>readBatch(testSheets.map(([n,body])=>new File([Uint8Array.from(atob(body),x=>x.charCodeAt(0))],n)),true);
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
