'use strict';
const byId=id=>document.getElementById(id);
let lang=routeLanguage(location.search,navigator.language);
let theme='dark',size=18;
try{
 const preferences=JSON.parse(localStorage.getItem('flowdesk:settings')||'{}');
 if(preferences.theme==='light')theme='light';
 if([16,18,21].includes(preferences.size))size=preferences.size;
 if(!new URLSearchParams(location.search).has('lang')&&supportedLanguages().includes(preferences.lang))lang=preferences.lang
}catch{}
const tr=(...values)=>baseLanguages.includes(lang)?values[baseLanguages.indexOf(lang)]:packs[lang]?.strings[values[0]]||values[1];
const label=k=>tr(k,...langStrings[k]);
const h=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const txt=(key,text)=>byId(key).textContent=text;
const tbl=(cols,rows)=>'<div class="table"><table><thead><tr>'+cols.map(x=>'<th>'+h(x)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(cell=>'<td>'+h(cell)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
function save(bytes,filename){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}));a.download=filename;a.click();if(/\.(xlsx|zip|txt)$/i.test(filename))window.dispatchEvent?.(new CustomEvent('fd-use',{detail:page}));
 setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
