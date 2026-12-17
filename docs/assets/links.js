'use strict';
// Only route and language ever enter a shared URL. The current batch lives in memory.
function routeLanguage(search,device='en'){
 const supported=['zh','en','fr','ko'];
 const query=new URLSearchParams(search).get('lang'),local=device.slice(0,2).toLowerCase();
 return supported.includes(query)?query:supported.includes(local)?local:'en'
}
function routePage(hash){return ['#tool','#lookup','#sum','#split','#text','#compose'].includes(hash)?hash.slice(1):'guide'}
function sharedURL(href,language,view){
 const url=new URL(href);
 if(!['https:','http:'].includes(url.protocol))return '';
 const clean=new URL(url.pathname,url.origin);
 clean.searchParams.set('lang',routeLanguage('?lang='+encodeURIComponent(language)));
 clean.hash=routePage('#'+view);
 return clean.href
}
function syncLocation(){
 const next=sharedURL(location.href,lang,page);
 if(next)history.replaceState(null,'',next)
}
function showShare(){
 const button=byId('shareView'), field=byId('linkField');
 const target=sharedURL(location.href,lang,page);
 button.hidden=!target;
 field.hidden=true;
 button.textContent=tr('分享链接','Share','Partager','링크 공유');
 button.title=tr('只分享当前页面和语言，不包含文件','Share this view and language only. Files stay local.','Seuls la page et la langue sont partagées.','화면과 언어만 공유하며 파일은 공유하지 않습니다.');
 button.onclick=async()=>{
  if(!target)return;
  try{
   await navigator.clipboard.writeText(target);
   button.textContent=tr('已复制','Copied','Copié','복사됨');
   setTimeout(()=>{if(button.textContent===tr('已复制','Copied','Copié','복사됨'))button.textContent=tr('分享链接','Share','Partager','링크 공유')},2200)
  }catch{
   field.value=target;field.hidden=false;field.select();button.textContent='Ctrl + C'
  }
 }
}
