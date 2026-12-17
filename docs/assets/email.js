'use strict';
// Email accounts are independent of the administrative portal. Keep provider tokens in memory only.
const emailConfig=null;
function makeEmailClient(config,transport){
 if(!config||!/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(config.origin)||!/^sb_publishable_[a-zA-Z0-9_-]{16,200}$/.test(config.key))throw Error('config');
 let session=null, pending='';
 async function request(path,method,body,privateCall=false){
  const headers={apikey:config.key,'Content-Type':'application/json'};
  if(privateCall){
   if(!session||Date.now()>=session.expires){session=null;throw Error('session')}
   headers.Authorization='Bearer '+session.token;
   if(method==='POST')headers.Prefer='resolution=merge-duplicates,return=minimal';
  }
  const result=await transport(config.origin+path,{method,body:body?JSON.stringify(body):undefined,headers,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error'});
  if(!result.ok){if(result.status===401)session=null;throw Error(result.status===429?'wait':'request')}
  const raw=await result.text();return raw?JSON.parse(raw):null
 }
 function profile(value){
  const {page,trim,blanks,unique,join,dedup}=value;
  if(!['guide','tool','lookup','sum','split','text','compose'].includes(page)||[trim,blanks,unique,dedup].some(x=>typeof x!=='boolean')||!['\n',', ',' / ',' | '].includes(join))throw Error('settings');
  return {page,trim,blanks,unique,join,dedup}
 }
 const store='/rest/v1/flowdesk_preferences';
 return {
  id:()=>session&&session.expires>Date.now()?session.id:'',
  async send(email){
   pending='';
   if(!/^\S+@[^@\s]+\.[^@\s]+$/.test(email)||email.length>254)throw Error('email');
   await request('/auth/v1/otp','POST',{email,create_user:true});pending=email;
  },
  async verify(email,token){
   if(!pending||email!==pending||!/^\d{6,10}$/.test(token))throw Error('code');
   const s=await request('/auth/v1/verify','POST',{type:'email',email,token});
   if(!s?.access_token||!s.user?.id||!Number(s.expires_in)||s.user.email?.toLowerCase()!==pending.toLowerCase())throw Error('code');
   session={token:s.access_token,id:s.user.id,expires:Date.now()+Number(s.expires_in)*1000};pending='';
  },
  async save(value){await request(store+'?on_conflict=user_id','POST',{user_id:session?.id,...profile(value)},true)},
  async restore(){const rows=await request(store+'?select=page,trim,blanks,unique,join,dedup&limit=1','GET',null,true);return rows?.length?profile(rows[0]):null},
  async erase(){await request(store+'?user_id=eq.'+encodeURIComponent(session?.id),'DELETE',null,true)},
  async logout(){try{if(session)await request('/auth/v1/logout?scope=local','POST',null,true)}finally{session=null;pending=''}}
 }
}
if(emailConfig){
 const client=makeEmailClient(emailConfig,fetch);
 const dialog=byId('mailPanel'), launch=byId('mailAccount');
 const say=(a,b,f,k)=>({zh:a,fr:f,ko:k}[lang]||b);
 const login=()=>say('邮箱登录','Email sign-in','Connexion par e-mail','이메일 로그인');
 const title=()=>client.id()?say('我的设置','My settings','Mes réglages','내 설정'):login();
 const show=()=>{
  const signed=!!client.id();launch.textContent=title();
  const button=(id,msg)=>'<button id="'+id+'">'+h(msg)+'</button>';
  dialog.innerHTML='<h2>'+h(title())+'</h2><p>'+h(say('验证邮箱会创建固定账号。登录仅限当前页面。手动保存时只同步工具选择和清理选项，不上传文件、文本或本机编号。','Verify your email to create an account. Sign-in lasts for this page only. Saving syncs only the selected tool and cleanup options. Files, text and device IDs stay local.','Vérifiez votre adresse pour créer un compte. La connexion reste sur cette page. Seuls les réglages sont synchronisés sur demande.','이메일을 인증하면 계정이 생성됩니다. 현재 페이지에서만 로그인하며 직접 저장한 도구와 설정만 동기화합니다.'))+'</p>'+
   (signed?'<p><code>FD-'+h(client.id())+'</code></p><div class="actions">'+button('msave',say('保存当前设置','Save settings','Enregistrer','설정 저장'))+button('mrestore',say('恢复上次设置','Restore settings','Restaurer','설정 불러오기'))+button('merase',say('删除云端设置','Delete saved settings','Supprimer','저장 설정 삭제'))+button('mexit',say('退出登录','Sign out','Déconnexion','로그아웃'))+'</div>':
   '<label>Email <input id="maddr" autocomplete="email" type="email" maxlength="254" required></label>'+button('msend',say('发送验证码','Send code','Envoyer le code','코드 전송'))+'<p><input id="mcode" aria-label="Code" autocomplete="one-time-code" inputmode="numeric" maxlength="10" placeholder="000000">'+button('mverify',say('验证并登录','Verify and sign in','Valider','인증 및 로그인'))+'</p>')+'<p role="status" id="mnotice"></p>'+button('mclose',say('关闭','Close','Fermer','닫기'));
  byId('mclose').onclick=()=>dialog.close();
  function on(id,op){
   const el=byId(id);if(!el)return;
   el.onclick=async()=>{
    const buttons=dialog.querySelectorAll('button');buttons.forEach(b=>b.disabled=true);
    txt('mnotice','…');
    try{const msg=await op();if(msg)txt('mnotice',msg)}
    catch{if(signed&&!client.id())show();txt('mnotice',say('请检查邮箱或验证码，稍后再试。登录超时请重新验证。','Check your email or code and try again shortly. Sign in again if your session expired.','Vérifiez votre adresse ou votre code, puis réessayez.','이메일과 인증 코드를 확인한 후 다시 시도하세요.'))}
    finally{buttons.forEach(b=>b.disabled=false)}
   }
  }
  const addr=()=>byId('maddr').value.trim();
  on('msend',async()=>{await client.send(addr());return say('请查看收件箱','Check your inbox','Consultez vos e-mails','받은편지함을 확인하세요')});
  on('mverify',async()=>{await client.verify(addr(),byId('mcode').value.trim());show()});
  on('msave',async()=>{await client.save(deviceMemory.settingsSnapshot());return say('已保存','Saved','Enregistré','저장했습니다')});
  on('mrestore',async()=>{const v=await client.restore();if(!v)return say('暂无设置','No saved settings','Aucun réglage','저장된 설정 없음');deviceMemory.apply(v);dialog.close();if(page===v.page)draw();else location.hash=v.page});
  on('merase',async()=>{if(!confirm(say('删除账号的已保存设置？','Delete your synced settings?','Supprimer vos réglages ?','저장한 설정을 삭제할까요?')))return '';await client.erase();return say('已清除','Deleted','Supprimé','삭제했습니다')});
  on('mexit',async()=>{try{await client.logout()}finally{show()}})
 };
 launch.hidden=false;launch.textContent=title();launch.onclick=()=>{show();dialog.showModal()};
 byId('lang').addEventListener('change',()=>{launch.textContent=title()});
}
