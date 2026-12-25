'use strict';
let page=routePage(location.hash);
let installPrompt=null;
const appHost=location.protocol==='https:'||location.hostname==='localhost';
function setupInstall(){
 byId('install').hidden=!appHost||window.matchMedia('(display-mode: standalone)').matches;
 txt('install',tr('安装网页版','Install web app','Installer le site','웹 앱 설치'));
 txt('installInfo',tr('在 Edge 或 Chrome 中打开本站，使用地址栏的安装图标，或从浏览器菜单安装为应用。若设备不支持安装，收藏此页也能直接使用。','In Edge or Chrome, use the install icon in the address bar or the app option in the browser menu. If unavailable, bookmark this page.','Dans Edge ou Chrome, utilisez l’icône d’installation ou le menu du navigateur. Sinon, ajoutez la page aux favoris.','Edge 또는 Chrome 주소창의 설치 아이콘이나 브라우저 메뉴를 사용하세요. 설치할 수 없으면 즐겨찾기에 추가하세요.'));
 byId('install').onclick=async()=>{
  if(installPrompt){
   const evt=installPrompt;installPrompt=null;
   try{await evt.prompt();return}catch{}
  }
  byId('instructions').showModal()
 };
 byId('closeInfo').onclick=()=>byId('instructions').close()
}
function draw(){
 const textPage=['text','compose'].includes(page),home=page==='guide';
 document.documentElement.dataset.theme=theme;document.documentElement.dataset.font=size;
 paintLanguages();document.documentElement.dir=/^(ar|he|ur|fa|yi|ps)(-|$)/.test(lang)?'rtl':'ltr';document.documentElement.lang=lang==='zh'?'zh-Hans':lang;
 document.title=featureNames()[page]+' · FlowDesk Lite';
 const names={guide:featureNames().guide,tool:tr('表格工作台','Spreadsheets','Tableurs','표 작업실'),text:tr('文本工作台','Text tools','Textes','텍스트 도구')};
 const selected=home?'guide':textPage?'text':'tool';
 for(const b of document.querySelectorAll('[data-page]')){
  const k=b.dataset.page;b.textContent=names[k];b.setAttribute('aria-pressed',String(selected===k));
  b.onclick=()=>{location.hash=k}
 }
 byId('lang').value=lang;byId('lang').setAttribute('aria-label',label('语言'));
 byId('size').value=size;byId('size').setAttribute('aria-label',label('字号'));
 ['标准','大字','特大'].forEach((k,i)=>byId('size').options[i].textContent=label(k));
 byId('theme').querySelector('span').textContent=label(theme==='dark'?'浅色':'深色');
 byId('theme').setAttribute('aria-label',label(theme==='dark'?'切换到浅色':'切换到深色'));
 byId('story').hidden=!home;byId('lite').hidden=home||textPage;byId('textDesk').hidden=!textPage;
 if(home)showGuide();else if(textPage)showText();else{
  mode=page==='tool'?'merge':page;renderLite()
 }
 txt('privacy',tr('文件和文本只在此浏览器中处理。刷新会清空工作区，分享链接仅包含工具和语言。','Files and text stay in this browser. Refreshing clears your work. Shared links contain only the tool and language.','Vos données restent dans ce navigateur. Actualiser efface le travail. Seuls l’outil et la langue sont partagés.','파일과 텍스트는 브라우저에서만 처리됩니다. 새로고침하면 작업이 지워지고 링크에는 도구와 언어만 포함됩니다.'));
 showShare();setupInstall();deviceMemory.paint()
}
function settings(){
 try{localStorage.setItem('flowdesk:settings',JSON.stringify({lang,theme,size}))}catch{}
 syncLocation();draw()
}
byId('lang').onchange=e=>{if(e.target.value==='more'){e.target.value=lang;managePacks();return}lang=e.target.value;settings()};
byId('size').onchange=e=>{size=+e.target.value;settings()};
byId('theme').onclick=()=>{theme=theme==='dark'?'light':'dark';settings()};
window.addEventListener('hashchange',()=>{page=routePage(location.hash);draw();window.scrollTo(0,0)});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;setupInstall()});
window.addEventListener('appinstalled',()=>{byId('install').hidden=true});
deviceMemory.init();
draw();
if(appHost&&'serviceWorker' in navigator){
 const workers=navigator.serviceWorker;
 let first=!workers.controller;
 workers.addEventListener('controllerchange',()=>{
  if(first){first=false;return}
  const notice=byId('newVersion');
  notice.textContent=tr('新版已就绪，请先导出结果，再刷新页面。','Update ready. Export your results before refreshing.','Mise à jour prête. Exportez les résultats avant d’actualiser.','새 버전이 준비되었습니다. 결과를 내보낸 뒤 새로고침하세요.');
  notice.hidden=false
 });
 workers.register('./sw.js',{updateViaCache:'none'}).then(reg=>{
  let last=Date.now();
  const check=()=>{if(!document.hidden&&Date.now()-last>=300000){last=Date.now();reg.update().catch(()=>{})}};
  document.addEventListener('visibilitychange',check);setInterval(check,300000)
 }).catch(()=>{})
}
