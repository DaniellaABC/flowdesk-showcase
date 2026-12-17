'use strict';
// Keep the device identifier local. A profile is a bookmark, never a login credential.
const deviceMemory=(()=>{
 const key='flowdesk:remember-v1';
 const title=()=>tr('本机记忆','On this device','Sur cet appareil','이 기기에 저장');
 const notice=()=>tr('仅保存在当前浏览器，清除网站数据会丢失。共享设备请关闭。','Stored in this browser only. Clearing site data erases this profile. Keep this off on shared devices.','Stockage dans ce navigateur uniquement. Effacer les données du site supprime le profil. Évitez les appareils partagés.','현재 브라우저에만 저장됩니다. 사이트 데이터를 삭제하면 프로필도 사라집니다. 공용 기기에서는 끄세요.');
 const get=()=>{try{const s=JSON.parse(localStorage.getItem(key));if(/^FD-L-[a-f0-9-]{36}$/.test(s?.id))return s}catch{}return null};
 const tool=v=>['tool','lookup','sum','split','text','compose'].includes(v)?v:'guide';
 const read=v=>typeof v==='string'?v:'';
 const settingsSnapshot=()=>({page:tool(page),trim:drafts.text.trim,blanks:drafts.text.blanks,unique:drafts.text.unique,join:drafts.text.join,dedup});
 const apply=s=>{
  for(const k of ['trim','blanks','unique'])if(typeof s[k]==='boolean')drafts.text[k]=s[k];
  if(['\n',', ',' / ',' | '].includes(s.join))drafts.text.join=s.join;
  if(typeof s.dedup==='boolean')dedup=s.dedup;
 };
 let current=get(),failed=false,delay;
 function stash(){
  if(!current||get()?.id!==current.id)return;
  const view=page==='guide'?current.page:page;
  const next={id:current.id,keep:!!current.keep,...settingsSnapshot(),page:tool(view),saved:Date.now()};
  if(next.keep)Object.assign(next,{text:drafts.text.source,compose:drafts.compose.source,pattern:drafts.compose.pattern});
  try{localStorage.setItem(key,JSON.stringify(next));current=next;failed=false}
  catch{failed=true}
  paint()
 }
 function paint(){
  const last=tool(current?.page);
  txt('remember',(failed?'! ':current?'✓ ':'')+title());
  const open=byId('continueWork');open.hidden=!current||last==='guide'||last===page;
  if(!open.hidden)open.textContent=tr('继续上次工作','Resume','Reprendre','이어서 작업')+' · '+featureNames()[last];
  txt('privacy',current?tr('本机记忆已开启。Excel 文件需重新选择。','Local memory is on. Select your spreadsheets again to resume.','Mémoire locale active. Sélectionnez à nouveau les fichiers Excel.','기기 저장이 켜져 있습니다. 엑셀 파일은 다시 선택해 주세요.'):tr('文件和文本在本机处理。刷新会清空未保存的内容。','Files and text stay on this device. Refreshing clears unsaved work.','Traitement local. Actualiser efface les données non enregistrées.','파일과 텍스트를 기기에서 처리합니다. 새로고침 시 저장하지 않은 내용은 삭제됩니다.'));
  if(failed)txt('privacy',tr('本机保存失败，请检查浏览器存储空间。','Could not save. Check available browser storage.','Échec de sauvegarde. Vérifiez le stockage.','저장 공간을 확인하세요.'));
 }
 function resume(){
  if(current&&tool(current.page)!=='guide')location.hash=tool(current.page);
 }
 function open(){
  const d=byId('localPanel');
  d.innerHTML='<h2>'+h(title())+'</h2><p>'+h(notice())+'</p><p><code id="localID"></code></p><label><input type="checkbox" id="keepDraft"> '+h(tr('同时保存文字草稿和文案模板（明文）','Also store text drafts and message templates as plain text','Conserver aussi les brouillons et modèles en clair','텍스트 초안과 서식도 일반 텍스트로 저장'))+'</label><p>'+h(tr('默认只记住最近用过的工具、去重和文本处理选项。不保存工作簿。此编号不能用来登录。','By default only the last tool, deduplication and cleanup settings are saved. No workbooks. This ID cannot sign you in.','Seuls le dernier outil et les options de nettoyage sont mémorisés par défaut. Aucun classeur. Cet identifiant ne permet pas de connexion.','기본적으로 최근 도구와 정리 설정만 저장합니다. 통합 문서와 로그인 정보는 저장하지 않습니다.'))+'</p><div class="actions"><button class="primary" id="keepHere"></button><button id="forgetHere"></button><button id="closeLocal"></button></div><p role="status" id="localMsg"></p>';
  const redraw=()=>{
   txt('localID',current?.id||'');byId('keepDraft').checked=!!current?.keep;
   txt('keepHere',current?tr('更新设置','Update','Actualiser','설정 변경'):tr('开启本机记忆','Remember here','Activer','저장 켜기'));
   byId('forgetHere').hidden=!current;
   txt('forgetHere',tr('关闭并清除记录','Forget this profile','Supprimer le profil','저장된 프로필 삭제'));
   txt('closeLocal',tr('关闭','Close','Fermer','닫기'));paint();
  };
  byId('keepHere').onclick=()=>{
   try{
    if(!current){const first={id:'FD-L-'+crypto.randomUUID()};localStorage.setItem(key,JSON.stringify(first));current=first}
    current.keep=byId('keepDraft').checked;stash();
    if(failed)throw Error();
    redraw();txt('localMsg',tr('已保存','Saved','Enregistré','저장했습니다'));
   }catch{txt('localMsg',tr('保存失败，请检查浏览器设置。','Check your browser storage settings.','Vérifiez les réglages du navigateur.','브라우저 저장 설정을 확인하세요.'))}
  };
  byId('closeLocal').onclick=()=>d.close();
  byId('forgetHere').onclick=()=>{
   if(!confirm(tr('删除本机编号和已保存的草稿？当前页面仍保留，请在离开前关闭。','Delete this ID and saved drafts? Close this tab when done to clear the active view.','Supprimer le profil et les brouillons ? Fermez ensuite cet onglet.','저장한 아이디와 초안을 삭제할까요? 사용 후 현재 탭도 닫아 주세요.')))return;
   localStorage.removeItem(key);current=null;failed=false;redraw();d.close()
  };
  redraw();d.showModal()
 }
 function init(){
  if(current){
   apply(current);
   if(current.keep){drafts.text.source=read(current.text);drafts.compose.source=read(current.compose);drafts.compose.pattern=read(current.pattern)}
   if(!location.hash&&tool(current.page)!=='guide'){page=tool(current.page);syncLocation()}
  }
  byId('remember').onclick=open;byId('continueWork').onclick=resume;
  const soon=()=>{if(current){clearTimeout(delay);delay=setTimeout(stash,250)}};
  for(const n of ['input','change','click'])document.addEventListener?.(n,soon);
  for(const n of ['pagehide','hashchange'])window.addEventListener(n,stash);
  window.addEventListener('storage',e=>{if(e.key===key&&get()?.id!==current?.id){current=null;paint()}});
 }
 return {init,paint,settingsSnapshot,apply}
})();
