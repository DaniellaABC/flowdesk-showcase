const langStrings={
  "语言": [
    "Language",
    "Langue",
    "언어"
  ],
  "字号": [
    "Text size",
    "Taille du texte",
    "글자 크기"
  ],
  "标准": [
    "Standard",
    "Normal",
    "기본"
  ],
  "大字": [
    "Large",
    "Grand",
    "크게"
  ],
  "特大": [
    "Extra large",
    "Très grand",
    "아주 크게"
  ],
  "浅色": [
    "Light",
    "Clair",
    "라이트"
  ],
  "深色": [
    "Dark",
    "Sombre",
    "다크"
  ],
  "切换到浅色": [
    "Use light theme",
    "Passer au thème clair",
    "밝은 테마로 전환"
  ],
  "切换到深色": [
    "Use dark theme",
    "Passer au thème sombre",
    "어두운 테마로 전환"
  ]
};
const baseLanguages=['zh','en','fr','ko'],packs=Object.create(null);
const supportedLanguages=()=>baseLanguages.concat(Object.keys(packs));
function readPack(p){
 if(!p||typeof p.code!=='string'||!/^[a-z]{2,3}(-[A-Za-z0-9]{2,8}){0,3}$/.test(p.code)||baseLanguages.includes(p.code)||typeof p.name!=='string'||!p.name.trim()||p.name.length>36||/[<>&"\u0000-\u001f]/.test(p.name)||!p.strings||typeof p.strings!=='object')throw Error('JSON');
 const strings=Object.create(null);
 for(const [k,v] of Object.entries(p.strings)){
  if(!Object.hasOwn(phraseBook,k)||!v||v===phraseBook[k])continue;
  if(typeof v!=='string'||v.length>1500||/[<>"\u0000-\u001f]/.test(v))throw Error(k);
  if(v.trim())strings[k]=v.trim()
 }
 if(!Object.keys(strings).length)throw Error('strings');
 return {code:p.code,name:p.name.trim(),strings}
}
function paintLanguages(){
 const picker=byId('lang');
 if(picker.add){
  while(picker.options.length>4)picker.remove(4);
  for(const v of Object.values(packs))picker.add(new Option(v.name,v.code));
  picker.add(new Option('＋ '+tr('添加语言','Add language','Ajouter une langue','언어 추가'),'more'));
 }
 txt('addLang','＋ '+tr('添加语言','Add language','Ajouter une langue','언어 추가'));
 byId('addLang').onclick=managePacks;
 const dl=byId('desktop');
 if(!dl.dataset.release)dl.dataset.release=dl.href;
 const pageCN=lang==='zh'&&['daniellaabc.github.io','localhost'].includes(location.hostname)&&location.protocol!=='file:'&&document.querySelector?.('script[src$="start.js"]');
 dl.href=pageCN?'./download.html':dl.dataset.release;
 dl.target=pageCN?'_blank':'_self';dl.rel='noopener noreferrer';
 txt('desktop',tr('下载 Windows 版 · x64','Download for Windows · x64','Télécharger pour Windows · x64','Windows 다운로드 · x64'));byId('survey').href='https://daniellaabc.github.io/flowdesk-showcase/feedback.html?lang='+(baseLanguages.includes(lang)?lang:'en');txt('survey',tr('反馈问卷','Feedback','Donner un avis','의견 보내기'))
}
function managePacks(){
 const modal=byId('languages');
 modal.innerHTML='<h2>'+tr('添加语言','Add language','Ajouter une langue','언어 추가')+'</h2><p>'+tr('也可用下方按钮交换 JSON 语言包。','Download the JSON template. Set the language code and name and translate the English values. Missing entries fall back to English. Saved on this device.','Téléchargez le modèle JSON. Modifiez le code, le nom et les traductions. Les champs manquants restent en anglais. Stockage local.','JSON 양식에서 코드와 이름을 바꾸고 영문을 번역한 후 가져오세요. 누락된 부분은 영어로 표시됩니다. 이 기기에 저장됩니다.')+'</p><div id="packlist"></div><input type="file" id="langFile" accept=".json" hidden><p role="alert" id="packError"></p><div class="actions"><button id="template">'+tr('下载模板','Download template','Modèle','양식 다운로드')+'</button><button id="applyPack" class="primary">'+tr('导入语言包','Import JSON','Importer','가져오기')+'</button><button id="leave">'+tr('关闭','Close','Fermer','닫기')+'</button></div>';
 function persist(next,code){
  try{localStorage.setItem('fdOfficePacks',JSON.stringify(next))}catch{throw Error('Storage')}
  for(const k of Object.keys(packs))delete packs[k];Object.assign(packs,next);
  lang=code;modal.close();settings()
 }
 for(const p of Object.values(packs)){
  const el=document.createElement('button');el.textContent=tr('移除','Remove','Retirer','삭제')+' · '+p.name;
  el.onclick=()=>{const next={...packs};delete next[p.code];persist(next,p.code===lang?'en':lang)};byId('packlist').appendChild(el)
 }
 byId('template').onclick=()=>save(JSON.stringify({code:'es',name:'Español',strings:{...phraseBook,'功能指南':'Guía de funciones','今天想处理什么？':'¿Qué quieres hacer hoy?','添加语言':'Añadir idioma'}},null,2),'FlowDesk-language.json');
 byId('applyPack').onclick=()=>byId('langFile').click();
 byId('leave').onclick=()=>modal.close();
 byId('langFile').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{if(f.size>600000)throw Error('600 KB');const p=readPack(JSON.parse((await f.text()).replace(/^\uFEFF/,'')));persist({...packs,[p.code]:p},p.code)}
  catch(err){txt('packError',tr('语言包无效或存储不足','Invalid pack or storage full','Fichier incorrect ou stockage plein','잘못된 파일 또는 저장 공간 부족')+' · '+String(err.message).slice(0,60))}
 };
 editLanguages(modal,phraseBook,packs,tr,raw=>{
  const p=readPack(raw);persist({...packs,[p.code]:p},p.code)
 },v=>save(JSON.stringify(v,null,2),'FlowDesk-'+v.code+'.json'));
 modal.prepend(modal.querySelector('h2'));
 modal.showModal();modal.scrollTop=0
}
// Generated dictionary
const phraseBook={
 "语言": "Language",
 "字号": "Text size",
 "标准": "Standard",
 "大字": "Large",
 "特大": "Extra large",
 "浅色": "Light",
 "深色": "Dark",
 "切换到浅色": "Use light theme",
 "切换到深色": "Use dark theme",
 "无法读取。请另存为普通 .xlsx 或 UTF-8 CSV。": "Save as a regular .xlsx or UTF-8 CSV.",
 "数据量过大，请拆分后重试。": "File too large. Split it and retry.",
 "公式无缓存或出错，请在 Excel 重算并保存。": "Resolve errors and recalculate in Excel.",
 "添加语言": "Add language",
 "下载 Windows 版 · x64": "Download for Windows · x64",
 "会员中心": "Account",
 "反馈问卷": "Feedback",
 "下载 JSON 模板，填写语言代码和名称，翻译右侧英文后导入。未翻译的文字显示英文。语言包保存在此设备。": "Download the JSON template. Set the language code and name and translate the English values. Missing entries fall back to English. Saved on this device.",
 "下载模板": "Download template",
 "导入语言包": "Import JSON",
 "关闭": "Close",
 "移除": "Remove",
 "语言包无效或存储不足": "Invalid pack or storage full",
 "分享链接": "Share",
 "只分享当前页面和语言，不包含文件": "Share this view and language only. Files stay local.",
 "已复制": "Copied",
 "表头行": "Header row",
 "数值列": "Value column",
 "分组列": "Group by",
 "请启用至少两张表，并选定对照表。": "Enable at least two sheets and select a reference.",
 "请选择匹配字段。若没有共同列，请统一列名。": "Select a common key. Rename headers first if needed.",
 "请在对照表中保留要补充的列。": "Include at least one additional reference field.",
 "匹配状态": "Status",
 "列名重复或为空": "Duplicate or empty column name",
 "对照表匹配值为空或重复，无法唯一匹配。": "Blank or duplicate reference key.",
 "已匹配": "Matched",
 "未匹配": "Unmatched",
 "主表或对照表没有数据。": "No source or reference rows.",
 "请选择拆分列。": "Select the split column.",
 "拆分列有空白值，请补齐。": "Fill blank split values first.",
 "一次最多拆成 100 份。": "Up to 100 files per ZIP.",
 "选择工作表和字段。": "Select sheets and columns.",
 "至少保留一列。": "Select at least one field.",
 "请在各表匹配分组列和数值列，分组与数值需不同。": "Map group and value to distinct fields in every sheet.",
 "分组为空": "Blank group",
 "缺值或非数字": "Missing or nonnumeric",
 "所选范围没有数据。": "No data in this range.",
 "用新批次替换当前工作区？": "Replace the current batch?",
 "正在本机读取…": "Reading locally…",
 "。新批次未导入，当前结果仍属于上一次。": " Previous batch retained.",
 "输入行": "input rows",
 "结果行": "output rows",
 "重复": "duplicates",
 "文件名": "File name",
 "行数": "Rows",
 "未匹配（保留在结果中）": "Unmatched (kept in output)",
 "各表所选列不一致，缺少的字段会留空。可将同义列改成相同名称。": "Missing columns will be blank. Rename equivalent fields to match.",
 "预览前 12 行，下载含全部结果。": "Preview of up to 12 rows. Download includes every row.",
 "对照表": "Reference sheet",
 "按共同列精确匹配，忽略首尾空格。其他已选表为主数据。": "Match shared fields exactly, trimming outer spaces. Other sheets supply the main rows.",
 "拆分列": "Split by",
 "乘数列（可选）": "Multiply by (optional)",
 "仅保留所选字段完全相同的首行": "Keep the first of identical selected rows",
 "文件只在浏览器内处理": "Processed in this browser",
 "拖入 Excel 或 CSV 文件": "Drop Excel or CSV files here",
 "最多 16 份，合计 12 MB": "Up to 16 files, 12 MB total",
 "更换批次": "Replace batch",
 "选择文件": "Choose files",
 "试用示例": "Try sample",
 "清空": "Clear",
 "选择表与列": "Sheets & columns",
 "默认每份文件的首张非空可见表。展开可调整表头行和统一列名。": "First visible nonempty sheet per file. Expand to edit headers and column names.",
 "核对结果": "Review output",
 "01　选择文件|02　选择列及处理方式|03　预览并下载": "01　Choose files|02　Align column names|03　Review and export",
 "适用于普通明细表，含隐藏行。读取原始值和已缓存公式结果，日期可能显示为序号，编号前导零请存为文本。合并单元格不自动填充。建议先用脱敏副本，下载前核对行数与合计。": "Use simple tables. Hidden rows count. Reads raw values and cached formula results. Dates may appear as serials. Store IDs as text. Merged cells are not filled down. Test with sanitized copies and verify totals.",
 "本机记忆": "On this device",
 "仅保存在当前浏览器，清除网站数据会丢失。共享设备请关闭。": "Stored in this browser only. Clearing site data erases this profile. Keep this off on shared devices.",
 "继续上次工作": "Resume",
 "本机记忆已开启。Excel 文件需重新选择。": "Local memory is on. Select your spreadsheets again to resume.",
 "文件和文本在本机处理。刷新会清空未保存的内容。": "Files and text stay on this device. Refreshing clears unsaved work.",
 "本机保存失败，请检查浏览器存储空间。": "Could not save. Check available browser storage.",
 "同时保存文字草稿和文案模板（明文）": "Also store text drafts and message templates as plain text",
 "默认只记住最近用过的工具、去重和文本处理选项。不保存工作簿。此编号不能用来登录。": "By default only the last tool, deduplication and cleanup settings are saved. No workbooks. This ID cannot sign you in.",
 "更新设置": "Update",
 "开启本机记忆": "Remember here",
 "关闭并清除记录": "Forget this profile",
 "已保存": "Saved",
 "保存失败，请检查浏览器设置。": "Check your browser storage settings.",
 "删除本机编号和已保存的草稿？当前页面仍保留，请在离开前关闭。": "Delete this ID and saved drafts? Close this tab when done to clear the active view.",
 "安装网页版": "Install web app",
 "在 Edge 或 Chrome 中打开本站，使用地址栏的安装图标，或从浏览器菜单安装为应用。若设备不支持安装，收藏此页也能直接使用。": "In Edge or Chrome, use the install icon in the address bar or the app option in the browser menu. If unavailable, bookmark this page.",
 "表格工作台": "Spreadsheets",
 "文本工作台": "Text tools",
 "文件和文本只在此浏览器中处理。刷新会清空工作区，分享链接仅包含工具和语言。": "Files and text stay in this browser. Refreshing clears your work. Shared links contain only the tool and language.",
 "功能指南": "Explore",
 "选列与合并": "Combine sheets",
 "跨表匹配": "Match columns",
 "分组与计算": "Group & calculate",
 "拆分文件": "Split files",
 "清理文本": "Clean a list",
 "批量生成文案": "Personalize messages",
 "从多份表格中挑选需要的列，统一列名、删除重复行，导出一份 Excel。": "Select the columns you need, align their names and remove duplicate rows in one workbook.",
 "按一个或多个相同字段从对照表补充信息，标出没有匹配的记录。": "Bring in fields from a reference sheet using one or more keys. Spot unmatched rows.",
 "按部门、项目等字段求和，也可以先将两列相乘，再按组汇总。": "Total a value by team or project, or multiply two columns before adding them up.",
 "按一列的不同取值分别生成 Excel 文件，一次下载整个压缩包。": "Create one workbook per distinct value in a column and download the set as a ZIP.",
 "去掉空行、多余空格和重复内容。保留原顺序，或把列表连成一行。": "Remove blank lines, extra spaces and duplicates. Keep the original order or join everything on one line.",
 "粘贴带表头的表格，用一份模板生成多条个性化通知，复制或下载。": "Paste a table with headers and turn each row into a custom message you can copy or save.",
 "FLOWDESK　/　办公助手": "FLOWDESK　/　OFFICE TOOLS",
 "今天想处理什么？": "What do you need to do?",
 "选择一项功能即可开始。可以用自己的文件，也可以先试用示例。": "Choose a tool to get started. Bring your own data or try a sample.",
 "文本": "Text",
 "请包含不重复的表头和至少一行数据，每行列数需一致。": "Include unique headers and at least one row. Check column counts.",
 "模板中请用 {列名} 引用表头。可选列": "Use {Header} in your message. Available fields",
 "引用值为空，数据行": "Empty field in data row",
 "粘贴表格，第一行是列名": "Paste a table with headers",
 "每行一条": "One entry per line",
 "文案模板": "Message template",
 "列名": "Header",
 "整理空格": "Trim spaces",
 "去空行": "Skip blanks",
 "去重": "Deduplicate",
 "分隔符": "Separator",
 "换行": "New line",
 "结果": "Result",
 "复制全部": "Copy all",
 "替换当前内容？": "Replace your text?",
 "创意分享": "Design",
 "市场调研": "Research",
 "{Name}，你好！感谢你报名参加「{Topic}」活动。": "Hi {Name}, thanks for joining the {Topic} session!"
};
try{for(const raw of Object.values(JSON.parse(localStorage.getItem('fdOfficePacks')||'{}'))){
 try{const p=readPack(raw);packs[p.code]=p}catch{}
}}catch{}

// The editor builds labels and fields as text. No workspace data is read.
function editLanguages(host,dict,installed,translate,apply,saveFile){
 const L=translate, box=document.createElement('section');
 box.className='packEditor';
 const add=(target,tag,caption,props={})=>{
  const el=document.createElement(tag);el.textContent=caption;Object.assign(el,props);target.append(el);return el
 };
 const title=L('添加语言','Add language','Ajouter une langue','언어 추가');
 const choice=add(box,'div','');
 choice.className='packOptions';
 const intro=add(box,'p',L('日语和西班牙语提供部分译文。也可以在这里自填译文，留空时显示英文。','Japanese and Spanish include starter translations. Add your own below. Blank entries use English.','Traductions partielles en japonais et espagnol. Les champs vides restent en anglais.','일본어와 스페인어는 일부만 번역됩니다. 빈 항목은 영어로 표시됩니다.'));
 const presets={
 ja:{name:'日本語',strings:{}},
 es:{name:'Español',strings:{}}
 };
 const words=[
 ['Excel 工作台','Excel 作業台','Espacio Excel'],['通用工作台','汎用作業台','Espacio general'],['工具与反馈','ツールとご意見','Herramientas y opiniones'],['更多语言','言語を追加','Más idiomas'],['新建空白流程','新しいフロー','Nuevo flujo'],['文档取字','文書から抽出','Extraer texto'],['团队流程库','チームのフロー','Flujos del equipo'],['导入流程','インポート','Importar'],['导出流程','エクスポート','Exportar'],['保存流程','保存','Guardar'],['清空数据','データを消去','Borrar datos'],['数据来源','データソース','Fuentes'],['处理步骤','処理手順','Pasos'],['预览与输出','プレビューと出力','Vista previa'],['生成步骤','手順を生成','Generar pasos'],['选择来源','データ選択','Fuentes'],['匹配与计算','照合と計算','Cruzar y calcular'],['设置输出','出力設定','Salidas'],['核对与下载','確認と保存','Revisar y descargar'],['我的方案','マイプラン','Mis planes'],['保存方案','プランを保存','Guardar plan'],['预览结果','結果の確認','Vista previa'],['选择来源文件','ファイルを選択','Elegir archivos'],['我的 Excel 汇总','Excel 集計','Mi resumen de Excel'],['把多个 Excel 汇总到一起','複数の Excel をまとめる','Combina varios libros de Excel'],
 ['语言','言語','Idioma'],['深色','ダーク','Oscuro'],['浅色','ライト','Claro'],['标准','標準','Normal'],['大字','大','Grande'],['特大','特大','Muy grande'],['关闭','閉じる','Cerrar'],['功能指南','機能一覧','Guía de funciones'],['分享链接','リンクを共有','Compartir'],['反馈问卷','ご意見','Comentarios'],['表格工作台','表計算','Hojas de cálculo'],['文本工作台','テキスト','Texto'],['本机记忆','この端末に保存','En este dispositivo'],['今天想处理什么？','今日は何をしますか？','¿Qué quieres hacer hoy?'],['选择一项功能即可开始。可以用自己的文件，也可以先试用示例。','ファイルを選ぶか、サンプルでお試しください。','Elige una herramienta y usa tus archivos o un ejemplo.'],['选列与合并','列を選択して結合','Seleccionar y combinar'],['跨表匹配','表の照合','Cruzar tablas'],['分组与计算','グループ集計','Agrupar y calcular'],['拆分文件','ファイルを分割','Dividir archivos'],['清理文本','テキストを整理','Limpiar texto'],['批量生成文案','メッセージを一括作成','Personalizar mensajes'],['文本','テキスト','Texto'],['结果','結果','Resultado'],['复制全部','すべてコピー','Copiar todo'],['去重','重複を削除','Eliminar duplicados'],['去空行','空行を削除','Omitir líneas vacías'],['整理空格','空白を整理','Ajustar espacios'],['试用示例','サンプルを試す','Probar ejemplo']
 ];
 for(const [k,a,b] of words)if(Object.hasOwn(dict,k)){presets.ja.strings[k]=a;presets.es.strings[k]=b}
 const warning=add(box,'div','',{role:'alert',className:'langError'});
 const report=()=>warning.textContent=L('请检查语言代码、名称和译文，或确认本机存储空间充足。','Check the language code, name, translation and device storage.','Vérifiez le code, le nom, les traductions et le stockage.','코드, 이름, 번역 및 저장 공간을 확인하세요.');
 const use=p=>{try{apply(p)}catch{report()}};
 for(const [code,v] of Object.entries(presets))add(choice,'button',v.name,{type:'button',onclick:()=>use(installed[code]||{...v,code})});
 const details=add(box,'details','');
 add(details,'summary',L('自己填写或修改译文','Add or edit translations','Ajouter ou modifier des traductions','직접 번역하거나 수정하기'));
 const select=add(details,'select','',{'ariaLabel':title});
 select.add(new Option('＋ '+title,''));
 for(const v of Object.values(installed))select.add(new Option(v.name,v.code));
 const pair=add(details,'div','',{className:'packOptions'});
 function field(parent,label,hint){
  const el=add(parent,'label',label);
  return add(el,'input','',{placeholder:hint,autocomplete:'off'})
 }
 const code=field(pair,L('语言代码','Code','Code','코드'),'de'),name=field(pair,L('显示名称','Name','Nom','이름'),'Deutsch');
 const search=field(details,L('查找界面文字','Find a phrase','Chercher une phrase','문구 검색'),'Excel');
 const items=add(details,'div','',{className:'packRows'});
 let draft={};
 function refresh(){
  items.replaceChildren();
  const q=search.value.trim().toLowerCase();
  for(const [k,en] of Object.entries(dict)){
   if(q&&!(k+' '+en+' '+(draft[k]||'')).toLowerCase().includes(q))continue;
   const input=field(items,k+' / '+en,'…');
   input.value=draft[k]||'';input.oninput=()=>{draft[k]=input.value}
  }
  if(!items.children.length)add(items,'p',L('无匹配项','No matches','Aucun résultat','검색 결과 없음'));
  items.scrollTop=0
 }
 select.onchange=()=>{
  const p=installed[select.value];code.value=p?.code||'';code.disabled=!!p;name.value=p?.name||'';draft={...p?.strings};search.value='';refresh()
 };
 search.oninput=refresh;details.ontoggle=()=>{if(details.open&&!items.children.length)refresh()};
 const actions=add(details,'div','',{className:'packOptions'});
 const submit=exportOnly=>{
  const id=code.value.trim(),label=name.value.trim();
  if(!/^[a-z]{2,3}(-[A-Za-z0-9]{2,8}){0,3}$/.test(id)||id.length>25||['zh','en','fr','ko'].includes(id)||(!select.value&&installed[id])||!label||label.length>36||/[<>&"\x00-\x1f]/.test(label))return report();
  const strings=Object.fromEntries(Object.entries(draft).filter(([k,v])=>v.trim()&&v!==dict[k]));
  if(!Object.keys(strings).length||Object.values(strings).some(v=>v.length>1500||/[<>&"\x00-\x1f]/.test(v)))return report();
  const pack={code:id,name:label,strings};
  if(exportOnly)saveFile(pack);else use(pack)
 };
 add(actions,'button',L('保存并使用','Save and use','Enregistrer et utiliser','저장 후 사용'),{type:'button',className:'packUse',onclick:()=>submit(false)});
 add(actions,'button',L('导出译文','Export','Exporter','내보내기'),{type:'button',onclick:()=>submit(true)});
 host.prepend(box)
}
