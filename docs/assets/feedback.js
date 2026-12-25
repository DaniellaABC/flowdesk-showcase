'use strict';
const $=k=>document.getElementById(k);
const requested=new URLSearchParams(location.search).get('lang');
let zh=requested?requested==='zh':navigator.language.startsWith('zh');
const t=(cn,en)=>zh?cn:en;
function update(){
 const active=document.querySelector('input[name="outcome"]:checked');
 const summary=['FlowDesk · '+$('tool').selectedOptions[0].textContent,active?.parentNode.textContent,$('note').value.trim()].filter(Boolean).join('\n');
 $('preview').textContent=summary;
 $('status').textContent='';
 $('consent').checked=false;$('github').disabled=true;
 $('email').href='mailto:dong8306@qq.com?subject=FlowDesk%20Beta%20Feedback&body='+encodeURIComponent(summary)
}
function render(){
 const index=$('tool').selectedIndex, result=document.querySelector('input[name="outcome"]:checked')?.value;
 document.documentElement.lang=zh?'zh-CN':'en';
 const content={
 language:t('English','简体中文'),headline:t('使用 FlowDesk 还顺手吗？','How did FlowDesk work for you?'),
 intro:t('哪个步骤省了时间？哪里还需要手动操作？请分享一次具体的体验。','Tell me about one task. What saved you time, and what did you still have to do by hand?'),
 which:t('你试用了哪项功能？','Which tool did you try?'),done:t('任务完成了吗？','Did you finish the task?'),
 what:t('你希望改进什么？（选填）','What would you change? (optional)'),
 privacy:t('请勿填写个人资料、客户名称、公司数据或文件内容。','Please leave out personal details, names, work data and file contents.'),
 next:t('预览并选择发送方式','Review and choose how to send'),
 local:t('此页只在本机生成反馈，不会自动提交。请复制后私信周冬月，或打开邮件草稿并自行发送。','This page prepares a draft on your device. Copy it into a LinkedIn message to Dongyue Zhou, or open your email app and send it there.'),
 copy:t('复制反馈，去 LinkedIn 私信','Copy for a LinkedIn message'),email:t('打开邮件草稿','Open email draft'),
 manual:t('未打开邮件应用？复制反馈，发到 dong8306@qq.com。','No email app? Copy your feedback and email it to dong8306@qq.com.'),
 public:t('可选 · 在 GitHub 公开反馈','Optional · Share publicly on GitHub'),
 warning:t('需要 GitHub 账号。继续后，草稿将通过网址传给 GitHub，可能保留在浏览历史中。点击 GitHub 的提交按钮后，内容和账号名将公开可见。','A GitHub account is required. Continuing sends the draft to GitHub in the URL, which may appear in your browser history. Submitting the issue on GitHub makes your text and username public.'),
 agree:t('我已删除敏感信息，并同意将草稿带到 GitHub。','I removed sensitive information and agree to send the draft to GitHub.'),
 github:t('前往 GitHub 确认','Review on GitHub'),try:t('返回 FlowDesk','Back to FlowDesk'),reset:t('清空反馈','Clear draft')
 };
 for(const [k,v] of Object.entries(content))$(k).textContent=v;
 $('note').placeholder=t('例如，我想把同事发来的两份周报放在一起，但两份表的列名不一样。','For example, I wanted to combine two reports but the headings were different.');
 $('try').href=$('home').href='./?lang='+(zh?'zh':'en')+'#guide';
 $('tool').replaceChildren();
 for(const item of (zh?['整体体验','选列与合并','跨表匹配','分组与计算','拆分文件','清理文本','批量生成文案','桌面版工作流程','安装与界面']:['Overall experience','Combine sheets','Match columns','Group and calculate','Split files','Clean a list','Personalize messages','Desktop workflows','Installation and interface']))$('tool').add(new Option(item));
 $('tool').selectedIndex=Math.max(0,index);
 $('options').replaceChildren();
 (zh?['顺利完成','部分完成','遇到困难','还没试用']:['Completed','Partly completed','Got stuck','Not tried yet']).forEach((text,i)=>{
  const l=document.createElement('label'),input=document.createElement('input');
  Object.assign(input,{type:'radio',name:'outcome',value:String(i),checked:String(i)===result});
  l.append(input,' '+text);$('options').append(l)
 });
 update()
}
$('language').onclick=()=>{zh=!zh;render()};
for(const id of ['tool','options','note'])$(id).oninput=update;
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText($('preview').textContent);$('status').textContent=t('已复制。请粘贴到 LinkedIn 私信后发送。','Copied. Paste into a LinkedIn message and send it.')}
 catch{const r=document.createRange();r.selectNodeContents($('preview'));const s=getSelection();s.removeAllRanges();s.addRange(r);$('status').textContent=t('已选中反馈，请复制。','Text selected. Use Copy.')}
};
$('consent').onchange=()=>{$('github').disabled=!$('consent').checked};
$('github').onclick=()=>{
 if(!$('consent').checked)return;
 const u=new URL('https://github.com/DaniellaABC/flowdesk-showcase/issues/new');
 u.searchParams.set('title','FlowDesk · '+$('tool').selectedOptions[0].textContent);
 u.searchParams.set('body',$('preview').textContent);
 window.open(u.href,'_blank','noopener,noreferrer')
};
$('reset').onclick=()=>{$('note').value='';$('tool').selectedIndex=0;document.querySelectorAll('input').forEach(i=>i.checked=false);update()};
render();
