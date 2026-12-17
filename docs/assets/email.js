'use strict';
// Email accounts are independent of the administrative portal. Keep provider tokens in memory only.
const emailConfig=null;
function makeEmailClient(config,transport){
 if(!config||!/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(config.origin)||!/^sb_publishable_[a-zA-Z0-9_-]{16,200}$/.test(config.key))throw Error('config');
 let session=null, pending='', nextSend=0;
 async function request(path,method,body,privateCall=false){
  const headers={apikey:config.key,'Content-Type':'application/json'};
  if(privateCall){
   if(!session||Date.now()>=session.expires){session=null;throw Error('session')}
   headers.Authorization='Bearer '+session.token;
   if(method==='POST')headers.Prefer='resolution=merge-duplicates,return=minimal';
  }
  const result=await transport(config.origin+path,{method,body:body?JSON.stringify(body):undefined,headers,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',redirect:'error',signal:typeof AbortSignal!=='undefined'&&AbortSignal.timeout?AbortSignal.timeout(18000):undefined});
  if(!result.ok){if(result.status===401)session=null;throw Error(result.status===429?'wait':result.status===401?'session':path==='/auth/v1/verify'?'code':path==='/auth/v1/otp'?'delivery':'request')}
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
  pending:()=>pending,
  wait:()=>Math.max(0,Math.ceil((nextSend-Date.now())/1000)),
  async send(email){
   if(nextSend>Date.now())throw Error('wait');
   email=email.trim().toLowerCase();
   if(!/^\S+@[^@\s]+\.[^@\s]+$/.test(email)||email.length>254)throw Error('email');
   await request('/auth/v1/otp','POST',{email,create_user:true});pending=email;nextSend=Date.now()+60000;
  },
  async verify(email,token){
   email=email.trim().toLowerCase();
   if(!pending||email!==pending||!/^\d{6,10}$/.test(token))throw Error('code');
   const s=await request('/auth/v1/verify','POST',{type:'email',email,token});
   if(!s?.access_token||!s.user?.id||!(Number(s.expires_in)>0)||s.user.is_anonymous===true||s.user.email?.toLowerCase()!==pending.toLowerCase())throw Error('code');
   session={token:s.access_token,id:s.user.id,expires:Date.now()+Number(s.expires_in)*1000};pending='';
  },
  async save(value){await request(store+'?on_conflict=user_id','POST',{user_id:session?.id,...profile(value)},true)},
  async restore(){const rows=await request(store+'?select=page,trim,blanks,unique,join,dedup&user_id=eq.'+encodeURIComponent(session?.id)+'&limit=1','GET',null,true);return rows?.length?profile(rows[0]):null},
  async erase(){await request(store+'?user_id=eq.'+encodeURIComponent(session?.id),'DELETE',null,true)},
  async logout(){try{if(session)await request('/auth/v1/logout?scope=local','POST',null,true)}finally{session=null;pending='';nextSend=0}}
 }
}
if(emailConfig){
 const client=makeEmailClient(emailConfig,fetch);
 const dialog=byId('mailPanel'), launch=byId('mailAccount');
 const say=(a,b,f,k)=>({zh:a,fr:f,ko:k}[lang]||b);
 const login=()=>say('邮箱登录','Email sign-in','Connexion par e-mail','이메일 로그인');
 const title=()=>client.id()?say('我的设置','My settings','Mes réglages','내 설정'):login();
 let timer,busy=false;
 const explain=err=>{
  switch(err.message){
   case 'email':return say('请填写有效邮箱。','Enter a valid email.','Saisissez une adresse valide.','올바른 이메일을 입력하세요.');
   case 'code':return say('请核对邮箱和最新验证码。验证码过期后请重新发送。','Check the address and latest code. Request a new code if it expired.','Vérifiez votre adresse et le dernier code reçu.','이메일과 최신 코드를 확인하세요.');
   case 'wait':return say('请求过于频繁，请稍后再试。','Too many requests. Try again later.','Réessayez dans un instant.','잠시 후 다시 시도하세요.');
   case 'delivery':return say('发信服务暂时无法发送到该邮箱。你仍可使用本机记忆。','Email is unavailable for this address. Local memory still works.','Envoi impossible. La mémoire locale reste disponible.','메일 전송에 실패했습니다. 기기 저장을 사용할 수 있습니다.');
   case 'session':return say('本次登录已过期，请重新验证。','Your session expired. Sign in again.','Session expirée. Reconnectez-vous.','다시 로그인하세요.');
   default:return say('连接未完成，请检查网络后重试。','Could not finish. Check your connection and try again.','Vérifiez votre connexion et réessayez.','인터넷 연결을 확인하고 다시 시도하세요.');
  }
 };
 function tick(){
  const send=byId('msend');if(!send)return;
  const wait=client.wait();
  send.disabled=busy||wait>0;
  send.textContent=(client.pending()?say('重新发送','Resend','Renvoyer','재전송'):say('发送验证码','Send code','Envoyer le code','코드 전송'))+(wait?' ('+wait+'s)':'');
 }
 function show(){
  clearInterval(timer);
  const signed=!!client.id();launch.textContent=title();
  const button=(id,msg,primary=false)=>'<button type="button" class="'+(primary?'primary':'')+'" id="'+id+'">'+h(msg)+'</button>';
  const subtitle=signed
   ?say('只同步工具和清理选项。工作簿、文字草稿和本机编号留在设备上。','Only the tool and cleanup settings sync. Workbooks, drafts and device IDs stay local.','Seuls les réglages sont synchronisés. Les fichiers et brouillons restent sur cet appareil.','도구와 설정만 동기화합니다. 파일과 초안은 이 기기에만 보관합니다.')
   :say('首次验证会创建个人账号。邮箱由 Supabase 验证。登录仅在当前页面有效，无需密码。','Verify once to create your account. Supabase verifies your email. Sign-in lasts for this page only. No password needed.','Supabase vérifie votre adresse. La première connexion crée votre compte. Session limitée à cette page.','Supabase가 이메일을 인증합니다. 처음 인증하면 계정이 생성됩니다. 로그인은 현재 페이지에서만 유지됩니다.');
  dialog.innerHTML='<h2>'+h(title())+'</h2><p>'+h(subtitle)+'</p>'+
   (signed?'<p><code>FD-'+h(client.id())+'</code></p><div class="actions">'+button('mrestore',say('恢复上次设置','Restore settings','Restaurer','설정 불러오기'),true)+button('msave',say('保存当前设置','Save settings','Enregistrer','설정 저장'))+button('merase',say('删除云端设置','Delete synced settings','Supprimer','저장 설정 삭제'))+button('mexit',say('退出登录','Sign out','Déconnexion','로그아웃'))+'</div>':
   '<label for="maddr">'+h(say('电子邮箱','Email address','Adresse e-mail','이메일 주소'))+'</label><div class="mailrow"><input id="maddr" autocomplete="email" type="email" maxlength="254" required placeholder="name@example.com">'+button('msend','',true)+'</div><section id="mstep" hidden><label for="mcode">'+h(say('邮件中的验证码','Code from your email','Code reçu','인증 코드'))+'</label><div class="mailrow"><input id="mcode" autocomplete="one-time-code" inputmode="numeric" maxlength="10">'+button('mverify',say('验证并登录','Verify and sign in','Valider','인증 및 로그인'),true)+'</div></section>')+
   '<p role="status" aria-live="polite" id="mnotice"></p>'+button('mclose',say('关闭','Close','Fermer','닫기'));
  byId('mclose').onclick=()=>dialog.close();
  const addr=()=>byId('maddr').value.trim().toLowerCase();
  function showStep(){byId('mstep').hidden=!client.pending()||client.pending()!==addr()}
  if(!signed){
   byId('maddr').value=client.pending();showStep();tick();timer=setInterval(tick,1000);
   byId('maddr').oninput=()=>{byId('mcode').value='';showStep()};
   byId('maddr').onkeydown=e=>{if(e.key==='Enter')byId('msend').click()};
   byId('mcode').onkeydown=e=>{if(e.key==='Enter')byId('mverify').click()};
  }
  function on(id,op){
   const el=byId(id);if(!el)return;
   el.onclick=async()=>{
    if(busy)return;
    busy=true;
    const controls=dialog.querySelectorAll('button:not(#mclose),input');
    controls.forEach(b=>b.disabled=true);txt('mnotice','…');
    try{const msg=await op();if(msg!==undefined)txt('mnotice',msg)}
    catch(err){if(signed&&!client.id())show();txt('mnotice',explain(err))}
    finally{busy=false;controls.forEach(b=>b.disabled=false);tick();if(!dialog.open)clearInterval(timer)}
   };
  }
  on('msend',async()=>{
   if(!byId('maddr').checkValidity())throw Error('email');
   await client.send(addr());showStep();byId('mcode').value='';
   return say('请查看收件箱或垃圾邮件。','Check your inbox and spam folder.','Vérifiez aussi les courriers indésirables.','받은편지함과 스팸함을 확인하세요.');
  });
  on('mverify',async()=>{
   await client.verify(addr(),byId('mcode').value.trim());show();
   return say('已登录。可恢复上次保存的设置，也可保存当前设置。','Signed in. Restore previous settings or save the current ones.','Connexion réussie. Restaurez ou enregistrez vos réglages.','로그인했습니다. 설정을 불러오거나 저장하세요.');
  });
  on('msave',async()=>{await client.save(deviceMemory.settingsSnapshot());return say('已保存','Saved','Enregistré','저장했습니다')});
  on('mrestore',async()=>{
   const v=await client.restore();
   if(!v)return say('尚未保存过设置。','No saved settings yet.','Aucun réglage enregistré.','저장된 설정 없음');
   deviceMemory.apply(v);dialog.close();if(page===v.page)draw();else location.hash=v.page;
  });
  on('merase',async()=>{if(!confirm(say('删除账号的已保存设置？','Delete your synced settings?','Supprimer vos réglages ?','저장한 설정을 삭제할까요?')))return '';await client.erase();return say('已清除','Deleted','Supprimé','삭제했습니다')});
  on('mexit',async()=>{try{await client.logout()}finally{show()}});
 }
 dialog.addEventListener('close',()=>{clearInterval(timer);if(byId('mcode'))byId('mcode').value=''});
 launch.hidden=false;launch.textContent=title();launch.onclick=()=>{if(!busy)show();dialog.showModal()};
 byId('lang').addEventListener('change',()=>{launch.textContent=title()});
}
