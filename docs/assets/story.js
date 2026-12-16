let page=routePage(location.hash),pooled=true;
function box(x,y,color){
 const [a,b,c]=color===1?['#abf8d9','#4bc497','#289a79']:['#d4d8ff','#9b9aef','#6f70cb'];
 return '<g transform="translate('+x+','+y+')" stroke="#11272a" stroke-width="1.8" stroke-linejoin="round"><path fill="'+b+'" d="M0 17 32 34V70L0 53Z"/><path fill="'+c+'" d="M32 34 64 17V53L32 70Z"/><path fill="'+a+'" d="M0 17 32 0 64 17 32 34Z"/><path d="M14 10 46 27V40L52 37V24L20 7Z" fill="#fff" opacity=".57" stroke="none"/><path d="M6 32 17 38M6 37 13 41" stroke-width="2"/></g>'
}
function graphic(){
 const set=(n,y,id,total,pack,color)=>'<text x="18" y="'+(y+30)+'" fill="#f1fbfb" font-size="20" font-weight="700">'+id+'</text><text x="18" y="'+(y+54)+'" fill="#b5c9d2" font-size="16">'+(pooled?total+' ÷ '+pack:(id==='M-01'?'3 + 1 + 1':'2 + 1'))+'</text>'+Array.from({length:n},(_,i)=>box(118+i*71,y,color)).join('');
 return '<svg viewBox="0 0 490 208" aria-hidden="true" width="100%">'+set(pooled?4:5,16,'M-01',40,10,1)+'<path stroke="#395254" d="M18 102H470"/>'+set(3,119,'M-02',36,12,2)+'</svg>'
}
function renderStory(){
 const a=tr('同料合箱','Pool by item','Par article','품목별 합포장'),b=tr('逐单装箱','Pack by order','Par commande','주문별 포장');
 byId('story').innerHTML='<div class="hero"><div class="copy"><div class="kicker">'+tr('物料计划　/　产品案例','MATERIALS PLANNING　/　CASE STUDY','PLANIFICATION　/　ÉTUDE DE CAS','자재 계획　/　프로젝트 사례')+'</div><h1>'+tr('76 件物料，<br>要装几箱？','76 units.<br>How many boxes?','76 unités.<br>Combien de colis ?','자재 76개,<br>몇 상자가 필요할까요?')+'</h1><p>'+tr('做物料计划时，我总要把不同表格里的订单拼起来，再核对备货量。我把这套流程做成了 FlowDesk。','In materials planning, I kept copying orders between spreadsheets and checking quantities by hand. I built FlowDesk to make those decisions easier to verify.','En planification, je recopiais les commandes entre plusieurs fichiers avant de vérifier les quantités. J’ai créé FlowDesk pour simplifier ce contrôle.','자재 계획 업무에서 여러 파일의 주문을 한곳에 옮겨 수량을 확인하곤 했습니다. 이 과정을 더 쉽게 검토하려고 FlowDesk를 만들었습니다.')+'</p><div class="actions"><button class="primary" id="try">'+tr('试用表格助手','Try the spreadsheet tool','Essayer l’outil','엑셀 도구 사용')+'　↗</button><button id="results">'+tr('看示例结果','Explore results','Voir les résultats','결과 보기')+'　↓</button></div></div>'+
 '<div class="diagram"><div class="segment"><button data-pool="1" aria-pressed="'+pooled+'">'+a+'</button><button data-pool="0" aria-pressed="'+!pooled+'">'+b+'</button></div><div id="diagramBody" aria-live="polite"></div></div></div>'+
 '<div class="byline"><b>Dongyue Zhou</b><span>'+tr('业务分析、流程设计与测试 · AI 辅助开发','Business analysis, workflow design and testing · AI-assisted development','Analyse métier, conception et tests · Développement assisté par IA','업무 분석, 프로세스 설계 및 테스트 · AI 활용 개발')+'</span><span>Python　/　JavaScript　/　Excel</span></div>';
 byId('try').onclick=()=>go('tool');byId('results').onclick=()=>byId('example').scrollIntoView({block:'start'});
 function refresh(){
  for(const b of document.querySelectorAll('[data-pool]')){
   b.setAttribute('aria-pressed',String(Boolean(+b.dataset.pool)===pooled));b.onclick=()=>{pooled=!!+b.dataset.pool;refresh()}
  }
  const orders=examples[lang].report.outputs[0].rows;
  const counts=['M-01','M-02'].map(item=>{const rows=orders.filter(x=>x[1]===item);return pooled?Math.ceil(rows.reduce((s,r)=>s+r[6],0)/rows[0][5]):rows.reduce((s,r)=>s+Math.ceil(r[6]/r[5]),0)});
  byId('diagramBody').innerHTML='<div class="qty"><b>'+counts.reduce((a,b)=>a+b)+'</b> '+tr('箱','boxes','colis','상자')+'<small>'+counts.join(' + ')+'</small></div>'+graphic()+'<p>'+(pooled?tr('若允许同料合箱，先合计再向上取整。M-01 的 40 件正好装满 4 箱。','If orders can share a box, add demand by item first. The 40 units of M-01 fill four boxes.','Si les commandes peuvent partager un colis, regroupez les articles. Les 40 unités M-01 remplissent quatre colis.','같은 품목을 합포장할 수 있으면 먼저 수량을 합산합니다. M-01은 40개로 4상자에 딱 맞습니다.'):tr('若订单必须分开，M-01 的 24、6、10 件要分别装 3、1、1 箱。','If orders must stay separate, 24, 6 and 10 units of M-01 take 3, 1 and 1 boxes.','Si les commandes restent séparées, les lots M-01 de 24, 6 et 10 unités nécessitent 3, 1 et 1 colis.','주문별로 포장해야 한다면 M-01의 24개, 6개, 10개에 각각 3상자, 1상자, 1상자가 필요합니다.'))+'</p>'
 }
 refresh()
}
function renderApp(){
 showShare();
 const story=page==='case';byId('story').hidden=byId('example').hidden=!story;byId('lite').hidden=story;
 const names=[tr('作品案例','Case study','Étude de cas','사례 보기'),tr('表格助手','Excel Lite','Outil Excel','엑셀 도구')];
 document.querySelectorAll('[data-page]').forEach((b,i)=>{b.textContent=names[i];b.setAttribute('aria-pressed',String(page===b.dataset.page));b.onclick=()=>go(b.dataset.page)});
 renderStory();renderLite();
 txt('how',tr('示例使用同料合箱规则。打开“按物料汇总”查看 4 箱和 3 箱。切换上方规则只改变示意图。','The example below uses pooling. Open “By item” to check 4 + 3 boxes. The switch above only changes the illustration.','L’exemple regroupe les articles. Ouvrez le récapitulatif par article pour vérifier les 4 + 3 colis. Le sélecteur ne modifie que l’illustration.','아래 예제는 합포장 기준입니다. 품목별 집계에서 4상자와 3상자를 확인하세요. 위의 버튼은 그림만 바꿉니다.'));
 txt('invite',tr('申请完整版本试用','Request a pilot','Demander un essai','체험 신청'));
 txt('inviteText',tr('欢迎在 LinkedIn 私信 Dongyue Zhou，告诉我最想简化的步骤。请勿发送工作文件。','Message Dongyue Zhou on LinkedIn with the step you want to simplify. Please keep work files private.','Contactez Dongyue Zhou sur LinkedIn pour décrire votre tâche. Gardez vos fichiers confidentiels.','LinkedIn에서 Dongyue Zhou에게 개선하고 싶은 작업을 알려주세요. 사내 파일은 보내지 마세요.'));
 const sample=tr('FlowDesk 试用申请。我每周需要合并约 __ 份表格，最耗时的步骤是 __。我想试用完整版。','FlowDesk pilot request. I combine about __ spreadsheets per week. The step that takes the longest is __. I’d like to try the full version.','Demande d’essai FlowDesk. Je regroupe __ fichiers par semaine. L’étape la plus longue est __. Je souhaite essayer la version complète.','FlowDesk 체험 신청. 매주 파일 약 __개를 합칩니다. 가장 오래 걸리는 작업은 __입니다. 전체 버전을 사용해 보고 싶습니다.');
 txt('copy',tr('复制申请文案','Copy request','Copier la demande','신청 문구 복사'));
 byId('copy').onclick=async()=>{const f=byId('requestText');f.hidden=false;f.value=sample;f.select();try{await navigator.clipboard.writeText(sample);txt('copy',tr('已复制，请自行发送','Copied · send it yourself','Copié · envoyez le message','복사 완료 · 직접 전송하세요'))}catch{txt('copy','Ctrl + C')}};
 byId('requestText').hidden=true
}
function go(p){page=p;syncLocation();draw();window.scrollTo(0,0)}
