'use strict';
const byId=id=>document.getElementById(id);
let lang=routeLanguage(location.search,navigator.language);
let type='excel',tab=0,selected=0,theme='dark',size=18;
const tr=(...values)=>values[['zh','en','fr','ko'].indexOf(lang)];
const label=k=>lang==='zh'?k:langStrings[k][['en','fr','ko'].indexOf(lang)];
const h=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const txt=(key,text)=>byId(key).textContent=text;
const samples={};
const generalData=[['Lin','T-801','Hangzhou',20],['Zhou','T-802','Suzhou',6],['He','T-804','Hangzhou',10]];
const tbl=(cols,rows)=>'<div class="table"><table><thead><tr>'+cols.map(x=>'<th>'+h(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(cell=>'<td>'+h(cell)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
function getMessage(i){
 const row=generalData[i];
 return samples[lang].replace(/\{([1-4])\}/g,(_,n)=>row[n-1])
}
function save(bytes,filename){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}));a.download=filename;a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
function draw(){
 renderApp();const d=examples[lang],xl=type==='excel',out=d.report.outputs[tab];byId('how').hidden=!xl;
 document.documentElement.dataset.theme=theme;
 document.documentElement.dataset.font=String(size);
 document.documentElement.lang=lang==='zh'?'zh-CN':lang;
 byId('lang').value=lang;byId('size').value=size;
 byId('theme').querySelector('span').textContent=label(theme==='dark'?'浅色':'深色');
 byId('theme').title=label(theme==='dark'?'切换到浅色':'切换到深色');
 byId('theme').setAttribute('aria-label',byId('theme').title);
 byId('size').setAttribute('aria-label',label('字号'));byId('lang').setAttribute('aria-label',label('语言'));
 Array.from(byId('size').options).forEach((op,i)=>op.textContent=label(['标准','大字','特大'][i]));
 for(const b of document.querySelectorAll('[data-view]')){
  b.setAttribute('aria-pressed',b.dataset.view===type?'true':'false');
  b.querySelector('span').textContent=label(b.dataset.view==='excel'?'Excel 工作台':'通用工作台');
 }
 txt('tag',label('内置练习 · 虚构数据'));
 txt('title',xl?d.name:label('订单与联系人'));
 txt('intro',xl?label('合并订单，按物料计算需求，再填写备货表和仓库通知。'):tr('修改一份模板，生成三条不同的通知。','Edit one template to generate three different messages.','Modifiez un modèle pour créer trois messages personnalisés.','양식 하나로 안내문 세 건을 만드세요.'));
 txt('export',xl?label('下载 ZIP'):label('全部 TXT'));
 byId('export').onclick=()=>xl?save(Uint8Array.from(atob(d.binary),c=>c.charCodeAt(0)),d.name+'.zip'):save('\uFEFF'+generalData.map((_,i)=>getMessage(i)).join('\n\n'),'FlowDesk.txt');
 const sec=byId('work');
 if(xl){
  const r=d.report;
  const metric=(n,k)=>'<span><b>'+n+'</b>'+label(k)+'</span>';
  sec.innerHTML='<div class="numbers">'+metric(r.input,'输入行数')+metric(r.files.length,'工作簿')+metric(r.changed,'改动单元格')+metric(r.pending,'待核对')+'</div>'+
  '<section><div class="choices">'+r.outputs.map((o,i)=>'<button data-item="'+i+'" aria-pressed="'+(tab===i)+'">'+h(o.name)+'<strong>'+o.actual+'</strong></button>').join('')+'</div><article>'+
  '<h2>'+h(out.name)+'</h2>'+tbl(out.cols,out.rows)+'<details><summary>'+label('来源与计算详情')+'</summary>'+
  '<p>'+h(out.places.join(' · '))+'</p>'+tbl([label('行号'),label('追溯来源')],out.loc.map((x,i)=>[i+1,x]))+'</details>'+
  (out.writes.length?'<details><summary>'+label('副本写入预览 · 前 80 格')+'</summary>'+tbl([label('单元格'),label('原值'),label('新值')],out.writes)+'</details>':'')+'</article></section>';
 }else{
  if(!Object.hasOwn(samples,lang))samples[lang]=tr('{1}，你好！请确认 {3} 门店的订单 {2} 共 {4} 件的到货时间。','Hi {1}, please confirm delivery of order {2} for our {3} store ({4} units).','Bonjour {1}, merci de confirmer la livraison de la commande {2} pour le magasin de {3} ({4} articles).','{1} 님, {3} 매장 주문 {2}의 상품 {4}개 배송 일정을 확인해 주세요.');
  const keys=tr(['联系人','订单号','城市','件数'],['Contact','Order','City','Units'],['Contact','Commande','Ville','Unités'],['담당자','주문번호','도시','수량']);
  sec.innerHTML='<section class="messages"><div class="choices">'+generalData.map((row,i)=>'<button data-contact="'+i+'" aria-pressed="'+(i===selected)+'">'+row[0]+'<strong>'+row[1]+'</strong></button>').join('')+'</div><article><h2>'+label('编辑文字模板')+'</h2><p>'+keys.map((v,i)=>'{'+(i+1)+'} '+v).join('　')+'</p><textarea id="edit" rows="3" maxlength="3000" aria-label="'+label('编辑文字模板')+'">'+h(samples[lang])+'</textarea><h2>'+label('结果预览')+'</h2><p id="msg"></p></article></section>';
  txt('msg',getMessage(selected));byId('edit').oninput=e=>{samples[lang]=e.target.value;txt('msg',getMessage(selected))}
 }
 txt('scope',tr('离线演示使用虚构数据。可在表格助手中合并自己的文件。模板回填请使用 FlowDesk Business。','Offline demo with fictional data. Use Excel Lite for your own tables. Template write-back requires FlowDesk Business.','Démo hors ligne sur données fictives. La fusion est disponible dans l’outil Excel. Le remplissage des modèles nécessite FlowDesk Business.','가상 데이터로 만든 오프라인 데모입니다. 엑셀 도구로 파일을 합칠 수 있습니다. 서식에 쓰려면 FlowDesk Business가 필요합니다.'));
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.item!=null)tab=+b.dataset.item;
 else if(b.dataset.contact!=null)selected=+b.dataset.contact;
 else if(b.dataset.view)type=b.dataset.view;
 else if(b.id==='theme')theme=theme==='dark'?'light':'dark';
 else return;
 draw()
});
byId('lang').onchange=e=>{lang=e.target.value;syncLocation();draw()};
byId('size').onchange=e=>{size=+e.target.value;draw()};
