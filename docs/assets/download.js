'use strict';
const input=document.getElementById('file');
const output=document.getElementById('state');
const expected=document.getElementById('digest').textContent.trim();
let attempt=0;
input.onchange=async()=>{
 const file=input.files[0], current=++attempt;
 output.textContent='';
 if(!file)return;
 const mismatch='文件与 7.0.4 版不一致，请勿运行，先核对文件和版本。';
 if(file.size!==21390162){output.textContent=mismatch;return}
 output.textContent='正在计算 SHA-256…';
 try{
  const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer()));
  const actual=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
  if(current===attempt)output.textContent=actual===expected?'校验值一致。此版本仍未签名。':mismatch;
 }catch{if(current===attempt)output.textContent='校验未完成，无法确认文件是否一致。'}
};
