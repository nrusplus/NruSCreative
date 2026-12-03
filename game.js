"use strict";
const screens=[...document.querySelectorAll(".screen")],announce=document.getElementById("announce");
function show(id){screens.forEach(s=>s.classList.toggle("active",s.id===id));window.scrollTo({top:0,behavior:"smooth"})}
const logKey="lifeChallengeLog-v1";let eventLog=[];
try{const saved=JSON.parse(sessionStorage.getItem(logKey)||"[]");if(Array.isArray(saved))eventLog=saved}catch(_){}
function logEvent(type,detail={}){const entry={at:new Date().toLocaleString("tr-TR"),type:type,detail:detail};eventLog.push(entry);try{sessionStorage.setItem(logKey,JSON.stringify(eventLog))}catch(_){}}
eventLog=eventLog.map(entry=>{const detail=entry&&entry.detail&&typeof entry.detail==="object"?entry.detail:{},secretTarget=/şifre|geçiş/i.test(String(detail.target||""));if(secretTarget&&["tus_basildi","tus_birakildi"].includes(entry.type))return {...entry,detail:{...detail,key:"[gizli]",code:"[gizli]"}};return entry});try{eventLog=JSON.parse(JSON.stringify(eventLog).replace(/3009/g,"[gizli]"));sessionStorage.setItem(logKey,JSON.stringify(eventLog))}catch(_){}
function eventTargetName(el){const node=el instanceof Element?el:document.body,target=node.closest("button,input,textarea,[role=button]");return target?(target.getAttribute("aria-label")||target.innerText||target.id||target.tagName).trim().replace(/\s+/g," ").slice(0,140):node.tagName}
document.addEventListener("pointerdown",e=>logEvent("basma",{target:eventTargetName(e.target),pointer:e.pointerType}),true);
document.addEventListener("click",e=>logEvent("tiklama",{target:eventTargetName(e.target)}),true);
document.addEventListener("keydown",e=>{const secret=e.target instanceof HTMLInputElement&&e.target.type==="password";logEvent("tus_basildi",{key:secret?"[gizli]":e.key,code:secret?"[gizli]":e.code,repeat:e.repeat,target:eventTargetName(e.target)})},true);
document.addEventListener("keyup",e=>{const secret=e.target instanceof HTMLInputElement&&e.target.type==="password";logEvent("tus_birakildi",{key:secret?"[gizli]":e.key,code:secret?"[gizli]":e.code,target:eventTargetName(e.target)})},true);
document.addEventListener("input",e=>{if(e.target.matches("input,textarea"))logEvent("yazi_girisi",{target:e.target.id,length:e.target.value.length})},true);
window.addEventListener("error",e=>logEvent("hata",{message:e.message,source:e.filename,line:e.lineno}));
window.addEventListener("unhandledrejection",e=>logEvent("islenmeyen_hata",{message:String(e.reason)}));
const actions=document.getElementById("love-actions"),no=document.getElementById("no"),hint=document.getElementById("hint");let escapes=0;
function dodge(){const a=actions.getBoundingClientRect(),y=document.getElementById("yes").getBoundingClientRect(),b=no.getBoundingClientRect();let x=0,t=0;for(let i=0;i<35;i++){x=Math.random()*Math.max(1,a.width-b.width);t=Math.random()*Math.max(1,a.height-b.height);if(!(x<y.right-a.left&&x+b.width>y.left-a.left&&t<y.bottom-a.top&&t+b.height>y.top-a.top))break}no.style.left=x+"px";no.style.top=t+"px";no.style.right="auto";escapes++;logEvent("hayir_kacti",{hareket:escapes,x:Math.round(x),y:Math.round(t)});hint.textContent=escapes>2?"Hayır biraz çekingen çıktı… Evet'e basıp devam edebilirsin 😄":"Hop, yakalayamadın! Bir daha dene…"}
no.addEventListener("pointerenter",dodge);no.addEventListener("focus",dodge);no.addEventListener("click",e=>{e.preventDefault();dodge()});no.addEventListener("touchstart",e=>{e.preventDefault();dodge()},{passive:false});
const qs=[
{text:"CDC'ye göre 2 yaş civarında çocuk hangi dil becerisini çoğunlukla gösterir?",a:["En az iki kelimeyi bir arada söyler","Bir masal yazar","Üç dilde sohbet eder","Alfabeyi tersten sayar"],c:0,w:"Örnek: “Daha süt.” CDC'nin 2 yaş dil dönüm noktalarından biri."},
{text:"3 yaş civarında bir çocuk sohbette genellikle ne yapabilir?",a:["En az iki karşılıklı konuşma alışverişi yapar","Bir saat sunum yapar","Her kelimeyi heceler","Yalnızca tek kelime söyler"],c:0,w:"En az iki karşılıklı konuşma alışverişi, CDC'nin 3 yaş dil dönüm noktalarından."},
{text:"3 yaş civarında çocuk hangi soru sözcüklerini sormaya başlayabilir?",a:["Kim, ne, nerede veya neden","Yalnızca ne zaman","Sadece nasıl","Hiç soru sormaz"],c:0,w:"Kim, ne, nerede veya neden soruları CDC'nin 3 yaş örnekleri arasında."},
{text:"Bir çocuğa gösterildiğinde daire çizmesi hangi yaş dönüm noktası örneğidir?",a:["1 yaş","2 yaş","3 yaş","5 yaş"],c:2,w:"Gösterildiğinde daire çizmek, CDC'nin 3 yaş bilişsel dönüm noktalarından."},
{text:"5 yaş civarında çocuk diğer çocuklarla oyun oynarken hangi beceriyi gösterebilir?",a:["Kuralları izler veya sırasını bekler","Her oyunu tek başına yönetir","Hiç sıra beklemez","Kuralları yalnızca ezberler"],c:0,w:"Kuralları izlemek veya oyunlarda sıra almak, CDC'nin 5 yaş dönüm noktalarından."}
];
let qi=0,score=0,locked=false,activeOptions=[];
function renderQ(){locked=false;const q=qs[qi];document.getElementById("q-count").textContent="SORU "+(qi+1)+" / 5";document.getElementById("q-score").textContent="PUAN "+score;document.getElementById("question").textContent=q.text;const box=document.getElementById("answers"),fb=document.getElementById("feedback");box.replaceChildren();fb.className="feedback";fb.textContent="";document.getElementById("next").hidden=true;q.a.forEach((a,i)=>{const b=document.createElement("button");b.className="choice";b.type="button";b.innerHTML='<span class="key">'+String.fromCharCode(65+i)+'</span><span></span>';b.lastElementChild.textContent=a;b.onclick=()=>answerQ(i);box.appendChild(b)});announce.textContent="Soru "+(qi+1)+": "+q.text}
function answerQ(n){if(locked)return;locked=true;const q=qs[qi];logEvent(n===q.c?"kolay_soru_dogru":"kolay_soru_yanlis",{soru:qi+1,secim:n,cevap:q.c});[...document.querySelectorAll("#answers .choice")].forEach((b,i)=>{b.disabled=true;if(i===q.c)b.classList.add("correct");if(i===n&&n!==q.c)b.classList.add("wrong")});if(n===q.c)score++;const f=document.getElementById("feedback");f.innerHTML="<strong>"+(n===q.c?"Bildin!":"Doğru cevap gösterildi.")+"</strong><span></span>";f.lastElementChild.textContent=q.w;f.classList.add("show");document.getElementById("q-score").textContent="PUAN "+score;document.getElementById("next").hidden=false;document.getElementById("next").textContent=qi===4?"Sonuç →":"Devam →"}
document.getElementById("yes").onclick=()=>{qi=0;score=0;document.getElementById("child-quiz").hidden=false;document.getElementById("child-done").classList.remove("show");show("child-stage");renderQ()};
document.getElementById("next").onclick=()=>{if(!locked)return;if(qi<4){qi++;renderQ()}else{document.getElementById("child-quiz").hidden=true;document.getElementById("quiz-score-final").textContent=score+"/5";document.getElementById("child-done").classList.add("show")}};

const canvas=document.getElementById("canvas"),ctx=canvas.getContext("2d"),N=20;let snake=[],dir={x:1,y:0},nextDir={x:1,y:0},food={x:13,y:10},sScore=0,sTimer=null,running=false,won=false;
function draw(){const u=canvas.width/N;ctx.fillStyle="#111629";ctx.fillRect(0,0,400,400);ctx.strokeStyle="#262d45";for(let i=1;i<N;i++){ctx.beginPath();ctx.moveTo(i*u,0);ctx.lineTo(i*u,400);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i*u);ctx.lineTo(400,i*u);ctx.stroke()}ctx.fillStyle="#ff786c";ctx.beginPath();ctx.arc((food.x+.5)*u,(food.y+.5)*u,u*.36,0,Math.PI*2);ctx.fill();snake.forEach(p=>{ctx.fillStyle="#c8f36a";ctx.beginPath();if(ctx.roundRect)ctx.roundRect(p.x*u+3,p.y*u+3,u-6,u-6,u*.2);else ctx.rect(p.x*u+3,p.y*u+3,u-6,u-6);ctx.fill()})}
function resetSnake(){clearInterval(sTimer);running=false;won=false;sScore=0;snake=[{x:8,y:10},{x:7,y:10},{x:6,y:10}];dir={x:1,y:0};nextDir={x:1,y:0};food={x:13,y:10};document.getElementById("snake-score").textContent="0 / 10";document.getElementById("snake-overlay").classList.remove("show");document.getElementById("snake-start").hidden=false;document.getElementById("snake-final").hidden=true;draw()}
function overlay(title,copy,label){document.getElementById("snake-title").textContent=title;document.getElementById("snake-copy").textContent=copy;document.getElementById("snake-overlay-btn").textContent=label;document.getElementById("snake-overlay").classList.add("show")}
function startSnake(){clearInterval(sTimer);running=true;document.getElementById("snake-overlay").classList.remove("show");document.getElementById("snake-start").hidden=true;sTimer=setInterval(step,115)}
function placeFood(){do{food={x:Math.floor(Math.random()*N),y:Math.floor(Math.random()*N)}}while(snake.some(p=>p.x===food.x&&p.y===food.y))}
function step(){dir=nextDir;const h={x:snake[0].x+dir.x,y:snake[0].y+dir.y},eat=h.x===food.x&&h.y===food.y,body=eat?snake:snake.slice(0,-1);if(h.x<0||h.y<0||h.x>=N||h.y>=N||body.some(p=>p.x===h.x&&p.y===h.y)){clearInterval(sTimer);running=false;logEvent("yilan_hatasi",{skor:sScore});document.getElementById("snake-start").hidden=true;overlay("Yılan duvara çarptı!","Skorun "+sScore+". Yeniden dene; 10 elmaya kadar devam.","Yeniden başla");return}snake.unshift(h);if(eat){sScore++;logEvent("yilan_elma",{skor:sScore});document.getElementById("snake-score").textContent=sScore+" / 10";if(sScore>=10){clearInterval(sTimer);running=false;won=true;logEvent("yilan_seviye_tamam",{skor:sScore});document.getElementById("snake-final").hidden=false;overlay("10 elma! 🐍","Yılan ustası oldun. Son seviye açıldı.","Dört kartı aç");return}placeFood()}else snake.pop();draw()}
function setDir(d){if(!running||d.x+dir.x===0&&d.y+dir.y===0){logEvent("yilan_yon_gecersiz",{yon:d});return}nextDir=d;logEvent("yilan_yon",{yon:d})}
const ds={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
document.querySelectorAll(".direction").forEach(b=>b.onclick=()=>setDir(ds[b.dataset.dir]));
document.addEventListener("keydown",e=>{if(!document.getElementById("snake-stage").classList.contains("active"))return;const k={ArrowUp:ds.up,ArrowDown:ds.down,ArrowLeft:ds.left,ArrowRight:ds.right,w:ds.up,s:ds.down,a:ds.left,d:ds.right};if(k[e.key]){e.preventDefault();setDir(k[e.key])}});
document.getElementById("to-snake").onclick=()=>{show("snake-stage");resetSnake();overlay("Yılan hazır mı?","Ok tuşlarına ya da ekrandaki oklara dokun. 10 elmayı ye!","Başla")};
document.getElementById("snake-start").onclick=()=>{resetSnake();startSnake()};
document.getElementById("snake-overlay-btn").onclick=()=>{if(won)startFinal();else{resetSnake();startSnake()}};
document.getElementById("snake-final").onclick=startFinal;

const cards=[
{id:"SA",rank:"A",name:"Maça As",suit:"♠",red:false,theme:"FİZİKSEL GÜÇ"},
{id:"HQ",rank:"Q",name:"Kupa Kız",suit:"♥",red:true,theme:"GÜVEN · İHANET"},
{id:"D2",rank:"2",name:"Karo 2",suit:"♦",red:true,theme:"MANTIK · STRATEJİ"},
{id:"S3",rank:"3",name:"Maça 3",suit:"♠",red:false,theme:"DAYANIKLILIK"}
];
const questions={
SA:{text:"Birbirine aşık iki kişi, uzun süreli bir mesafeden sonra ilk kez bir araya geliyor. Geçmiş kırgınlıklarını ve birbirlerine dair şüpheleri konuşuyor; dürüstlük ve gerçek güven sınanıyor. Bu durum hangi kart türüdür?",correct:2,answer:"Kupa (♥). Güven, dürüstlük, duygusal bağ ve psikolojik sınanma öne çıkar.",options:[
"Maça (♠) — Çünkü ikilinin uzun yürüyüş yapıp fiziksel olarak yorulması gerekir.",
"Karo (♦) — Çünkü aralarındaki tartışmayı çözmek için mantık ve matematik formülleri gerekir.",
"Kupa (♥) — Çünkü güven, dürüstlük, duygusal bağ ve psikolojik sınanma ön plandadır.",
"Sinek (♣) — Çünkü tek başlarına karar veremeyip kalabalık bir ekibin komutlarını takip etmeleri gerekir."
]},
HQ:{text:"Birbirine aşık iki kişi birlikte kaçış odasına giriyor. Kapı için aşklarına dair özel şifreleri tarih, sayı ve mantık ilişkileriyle bulmaları; zamanlayıcı bitmeden çözmeleri gerekiyor. Duygular yoğunken soğukkanlı analiz şart. Hangi kart türü?",correct:2,answer:"Karo (♦). Zeka, mantık, şifre çözme, strateji ve soğukkanlı analiz öne çıkar.",options:[
"Kupa (♥) — Çünkü yalnızca birbirlerine sarılıp ağlamaları ve duygularını itiraf etmeleri gerekir.",
"Maça (♠) — Çünkü kapıyı kırmak için saatlerce ağırlık kaldırmaları ve koşmaları gerekir.",
"Karo (♦) — Çünkü zeka, mantık, şifre çözme, strateji ve soğukkanlı analiz ön plandadır.",
"Sinek (♣) — Çünkü on kişilik bir ekiple yalnızca fiziksel sıraya girmeleri gerekir."
]},
D2:{text:"Birbirine aşık iki kişi kıskançlık, geçmiş kırgınlıklar ve sadakat şüphesi yüzünden yüzleşiyor. İkisi de samimi olmak istiyor ama incinme korkusu ve şüpheler yüzünden güvenemiyor; tek bir yanlış söz bağlarını koparabilir. Hangi kart türü?",correct:2,answer:"Kupa (♥). Güven, sadakat, duygusal bağ ve psikolojik baskı merkezde.",options:[
"Maça (♠) — Çünkü aralarındaki sorunu çözmek için hızla koşmaları ve fiziksel güç harcamaları gerekir.",
"Karo (♦) — Çünkü duygularını çözmek için matematiksel formüller ve şifre bulmacaları çözmeleri gerekir.",
"Kupa (♥) — Çünkü güven, sadakat, duygusal bağ ve psikolojik sınanma ön plandadır.",
"Sinek (♣) — Çünkü sorunu çözmek için kalabalık bir spor takımıyla uyum içinde çalışmaları gerekir."
]},
S3:{text:"Bir çift ortak gelecek ve düğün/yaşam planı kurarken iki ailenin ve arkadaşlarının beklentileriyle uğraşıyor. Koşturma, bütçe, planlama, kendi uyumları ve çevreyle koordinasyon birlikte gerekiyor. Hangi kart türü?",correct:0,answer:"Sinek (♣). Denge, planlama ve ekip/çevre koordinasyonu birlikte işler.",options:[
"Sinek (♣) — Çünkü fiziksel efor, mantıklı planlama, denge ve ekip/çevre koordinasyonu birlikte işler.",
"Maça (♠) — Çünkü yalnızca tek başına ağırlık kaldırmak ve hız koşusu yapmak gerekir.",
"Karo (♦) — Çünkü aralarındaki uyumu bulmak için yalnızca denklem çözmek gerekir.",
"Kupa (♥) — Çünkü çevrelerindeki hiç kimseyle konuşmadan yalnızca kapalı bir odada yüzleşmeleri gerekir."
]}
};
const stateKey="lifeCardQuestions-v2";
let minutesPerQuestion=3,configured=false,opened=new Set(),completed=new Set(),activeQuestion=null,questionTimer=null,secondsLeft=0,miniDone=false;
function restoreState(){
 try{const raw=sessionStorage.getItem(stateKey);if(!raw)return;const s=JSON.parse(raw);if(!s||!s.configured)return;configured=true;minutesPerQuestion=s.minutes;opened=new Set(s.opened||[]);completed=new Set(s.completed||[]);miniDone=!!s.miniDone}catch(_){}
}
function saveState(){try{sessionStorage.setItem(stateKey,JSON.stringify({configured:configured,minutes:minutesPerQuestion,opened:Array.from(opened),completed:Array.from(completed),miniDone:miniDone}))}catch(_){} }
function makeLeaves(id="leaf-layer"){
 const layer=document.getElementById(id);if(!layer)return;layer.replaceChildren();const leaves=["🍂","🍁","🍃"];
 for(let i=0;i<26;i++){const leaf=document.createElement("span");leaf.className="leaf";leaf.textContent=leaves[Math.floor(Math.random()*leaves.length)];leaf.style.setProperty("--x",Math.random()*100+"%");leaf.style.setProperty("--size",12+Math.random()*18+"px");leaf.style.setProperty("--duration",9+Math.random()*16+"s");leaf.style.setProperty("--delay",-Math.random()*23+"s");leaf.style.setProperty("--drift",(Math.random()*180-90)+"px");layer.appendChild(leaf)}
}
function makeDeck(){
 const grid=document.getElementById("deck-grid");grid.replaceChildren();
 cards.forEach(c=>{const b=document.createElement("button");b.type="button";b.className="final-card"+(c.red?" red":"");b.dataset.id=c.id;b.setAttribute("aria-label",c.name+" · "+c.theme);b.innerHTML='<span class="rank">'+c.rank+'</span><span class="suit">'+c.suit+'</span><span class="card-name">'+c.name+'</span><small>'+c.theme+'</small>';b.onclick=()=>openQuestion(c.id);grid.appendChild(b)})
}
function updateCards(){
 cards.forEach(c=>{const b=document.querySelector('.final-card[data-id="'+c.id+'"]');if(!b)return;b.disabled=opened.has(c.id);b.classList.toggle("done",completed.has(c.id));if(opened.has(c.id))b.setAttribute("aria-label",c.name+" · soru açıldı, tekrar açılamaz")});
 document.getElementById("deck-progress").textContent=completed.size+" / 4";
}
function renderFinalState(){
 document.getElementById("time-setup").hidden=configured;
 document.getElementById("deck-grid").hidden=!configured;
 const selected=document.getElementById("time-selected");selected.hidden=!configured;
 if(configured)selected.textContent="Her soru için "+minutesPerQuestion+" dakika. Açılan kart kilitlenir.";
 updateCards();
 if(opened.size&&!activeQuestion)document.getElementById("deck-status").textContent="Önceden açılan kartlar kilitli. Açılmamış kartlardan devam et.";
}
function startFinal(){
 clearInterval(sTimer);restoreState();makeDeck();makeLeaves();makeLeaves("leaf-layer-mini");renderFinalState();
 document.querySelector(".topbar").style.display="none";
 if(configured&&completed.size===4){if(miniDone){document.querySelector(".topbar").style.display="";show("ending")}else startMemory();return}
 show("card-stage");
}
function setQuestionTime(){
 const input=document.getElementById("minutes-input"),value=Number(input.value);
 if(!Number.isInteger(value)||value<1||value>60){logEvent("sure_secimi_hatasi",{girilen:input.value});document.getElementById("deck-status").textContent="1 ile 60 arasında tam dakika seç.";input.focus();return}
 minutesPerQuestion=value;configured=true;opened=new Set();completed=new Set();miniDone=false;saveState();logEvent("sure_ayarlandi",{dakika:value});renderFinalState();
 document.getElementById("deck-status").textContent="Her soruyu açmadan önce düşün: açınca saati başlar, sonra tekrar açılmaz.";
}
function setupModal(badge,title,copy,foot){
 document.getElementById("mission-badge").textContent=badge;document.getElementById("mission-title").textContent=title;
 document.getElementById("mission-copy").textContent=copy;document.getElementById("mission-foot").textContent=foot||"";
 document.getElementById("mission-feedback").textContent="";document.getElementById("mission-body").replaceChildren();
 document.getElementById("question-clock").hidden=true;document.getElementById("close").hidden=false;
}
function formatQuestionClock(){
 const mm=Math.floor(secondsLeft/60),ss=secondsLeft%60;
 document.getElementById("question-countdown").textContent=String(mm).padStart(2,"0")+":"+String(ss).padStart(2,"0");
}
function openQuestion(id){
 if(!configured||opened.has(id)||activeQuestion)return;
 const card=cards.find(c=>c.id===id);opened.add(id);activeQuestion=id;secondsLeft=minutesPerQuestion*60;saveState();logEvent("kart_sorusu_acildi",{kart:card.name,dakika:minutesPerQuestion});updateCards();
 const q=questions[id];setupModal(card.suit+"  "+card.theme,card.name+" · Hayat senaryosu",q.text,"Soru yalnızca bir kez açılır. Yanlış seçenek kayda geçer; süre bitene kadar tekrar deneyebilirsin.");
 document.getElementById("question-clock").hidden=false;document.getElementById("close").hidden=true;formatQuestionClock();
 activeOptions=q.options.map((text,i)=>({text:text,correct:i===q.correct}));for(let i=activeOptions.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[activeOptions[i],activeOptions[j]]=[activeOptions[j],activeOptions[i]]}
 const body=document.getElementById("mission-body"),box=document.createElement("div");box.className="mission-answers";box.setAttribute("role","group");box.setAttribute("aria-label","Cevap seçenekleri");
 activeOptions.forEach((option,i)=>{const b=document.createElement("button");b.type="button";b.className="choice";b.innerHTML='<span class="key">'+String.fromCharCode(65+i)+'</span><span></span>';b.lastElementChild.textContent=option.text;b.onclick=()=>answerCardChoice(i);box.appendChild(b)});
 const help=document.createElement("button");help.type="button";help.className="primary answer-help";help.textContent="Bu soruyu atla";help.onclick=askPassword;
 body.append(box,help);document.getElementById("backdrop").classList.add("open");
 questionTimer=setInterval(()=>{secondsLeft--;formatQuestionClock();if(secondsLeft<=0)finishQuestion(false)},1000);
}
function answerCardChoice(index){
 if(!activeQuestion)return;const choice=activeOptions[index],feedback=document.getElementById("mission-feedback");document.querySelectorAll("#mission-body .choice").forEach(b=>b.classList.remove("wrong"));
 if(!choice.correct){logEvent("kart_sorusu_yanlis",{kart:cards.find(c=>c.id===activeQuestion).name,secim:choice.text,dogruCevap:questions[activeQuestion].answer});document.querySelectorAll("#mission-body .choice")[index].classList.add("wrong");feedback.textContent="Yanlış seçim. Süre bitmeden yeniden düşün.";return}
 logEvent("kart_sorusu_dogru",{kart:cards.find(c=>c.id===activeQuestion).name,secim:choice.text});finishQuestion(true);
}
function leaveQuestionResult(){document.getElementById("backdrop").classList.remove("open");if(completed.size===4)startMemory();else show("card-stage")}
function finishQuestion(answered){
 if(!activeQuestion)return;clearInterval(questionTimer);questionTimer=null;
 const id=activeQuestion,q=questions[id];activeQuestion=null;completed.add(id);saveState();logEvent(answered?"kart_sorusu_kilitlendi":"kart_sorusu_suresi_doldu",{kart:cards.find(c=>c.id===id).name,dogruCevap:q.answer});updateCards();
 document.getElementById("deck-status").textContent=answered?"Doğru cevap! Bu kart kilitlendi.":"Süre doldu; bu kart kilitlendi.";document.getElementById("mission-feedback").textContent=(answered?"Doğru cevap: ":"Süre doldu. Doğru cevap: ")+q.answer;
 document.getElementById("mission-body").replaceChildren();const next=document.createElement("button");next.type="button";next.className="primary";next.textContent=completed.size===4?"Ekip oyununa geç →":"Kartlara dön →";next.onclick=leaveQuestionResult;document.getElementById("mission-body").append(next);document.getElementById("close").hidden=false;
}
let memoryRoute=[],memoryStarted=false,memoryProgress=0,memoryResetting=false;
function startMemory(){
 if(miniDone){document.querySelector(".topbar").style.display="";show("ending");return}
 document.querySelector(".topbar").style.display="none";makeLeaves("leaf-layer-mini");memoryRoute=Array.from({length:16},(_,i)=>i);for(let i=memoryRoute.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[memoryRoute[i],memoryRoute[j]]=[memoryRoute[j],memoryRoute[i]]}memoryRoute=memoryRoute.slice(0,10);memoryStarted=false;memoryProgress=0;memoryResetting=false;
 const grid=document.getElementById("memory-grid");grid.replaceChildren();for(let cell=0;cell<16;cell++){const step=memoryRoute.indexOf(cell),b=document.createElement("button");b.type="button";b.className="memory-cell"+(step>=0?" path":"");b.dataset.cell=String(cell);b.textContent=step>=0?String(step+1):"";b.setAttribute("aria-label",step>=0?"Rota adımı "+(step+1):"Boş hücre");b.disabled=true;b.onclick=()=>tapMemoryCell(cell,b);grid.appendChild(b)}
 document.getElementById("memory-status").textContent="10 hücreli rotayı ezberle; sonra aynı sırayla seç.";const hide=document.getElementById("hide-route");hide.disabled=false;hide.textContent="Rotayı gizle · başla";hide.onclick=hideMemoryRoute;show("mini-stage");
}
function hideMemoryRoute(){
 if(memoryStarted)return;memoryStarted=true;document.querySelectorAll(".memory-cell").forEach(b=>{b.textContent="";b.classList.remove("path");b.disabled=false;b.setAttribute("aria-label","Gizli rota hücresi")});document.getElementById("hide-route").disabled=true;document.getElementById("hide-route").textContent="Rota gizlendi";document.getElementById("memory-status").textContent="Adım 1 / 10 · sırayı hatırla.";logEvent("hafiza_rotasi_gizlendi",{adim:memoryRoute.length});
}
function tapMemoryCell(cell,button){
 if(!memoryStarted||memoryResetting||miniDone)return;const expected=memoryRoute[memoryProgress];
 if(cell!==expected){logEvent("hafiza_hatasi",{adim:memoryProgress+1,secim:cell+1,beklenen:expected+1});memoryProgress=0;memoryResetting=true;document.querySelectorAll(".memory-cell").forEach(b=>b.classList.remove("hit","path"));button.classList.add("miss");document.getElementById("memory-status").textContent="Yanlış hücre. Baştan başla; rota gizli kalacak.";setTimeout(()=>{button.classList.remove("miss");memoryResetting=false;document.getElementById("memory-status").textContent="Adım 1 / 10 · yeniden dene."},650);return}
 button.classList.add("hit");memoryProgress++;logEvent("hafiza_adimi_dogru",{adim:memoryProgress});
 if(memoryProgress>=memoryRoute.length){miniDone=true;saveState();logEvent("hafiza_oyunu_tamamlandi",{adim:memoryProgress});document.getElementById("memory-status").textContent="Rota tamamlandı. Meydan okuma bitti.";document.querySelectorAll(".memory-cell").forEach(b=>b.disabled=true);document.getElementById("hide-route").hidden=true;setTimeout(()=>{document.querySelector(".topbar").style.display="";show("ending")},800);return}
 document.getElementById("memory-status").textContent="Adım "+(memoryProgress+1)+" / 10 · devam et.";
}
function downloadLog(){
 logEvent("txt_indirme_baslatildi",{kayitSayisi:eventLog.length+1});const header="Meydan Okuma · Oturum Kaydı\r\nOluşturulma: "+new Date().toLocaleString("tr-TR")+"\r\nKayıt sayısı: "+eventLog.length+"\r\nNot: Şifre alanındaki tuşlar maskelenir; diğer tuş olayları, tıklamalar ve hatalar kayda girer. Kayıt bu tarayıcı sekmesinde tutulur.\r\n\r\n";const lines=eventLog.map((item,i)=>String(i+1).padStart(4,"0")+" | "+item.at+" | "+item.type+" | "+JSON.stringify(item.detail));const blob=new Blob([header,lines.join("\r\n")+"\r\n"],{type:"text/plain;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a"),stamp=new Date().toISOString().replace(/[:.]/g,"-");a.href=url;a.download="meydan-okumasi-"+stamp+".txt";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function acceptPasscode(input,feedback){
 if(input.value==="3009"){
  logEvent("sifreli_gecis_dogru",{asama:activeQuestion?"kart_sorusu":"kart_destesi"});
  if(activeQuestion){clearInterval(questionTimer);questionTimer=null;activeQuestion=null;document.getElementById("backdrop").classList.remove("open")}
  document.getElementById("backdrop").classList.remove("open");completed=new Set(cards.map(c=>c.id));opened=new Set(cards.map(c=>c.id));configured=true;saveState();updateCards();document.querySelector(".topbar").style.display="none";show("card-stage");triggerStorm();return
 }
 logEvent("sifreli_gecis_yanlis",{girilenKarakter:input.value.length});input.value="";feedback.textContent="Şifre yanlış. Yeniden dene.";input.focus()
}
function mountInlinePasscode(host){
 let panel=host.querySelector(".inline-passcode");if(panel){panel.querySelector("input").focus();return}
 panel=document.createElement("div");panel.className="inline-passcode";panel.style.cssText="display:grid;gap:8px;margin:12px 0;padding:12px;border:1px solid #66745e;border-radius:12px;background:#101913";
 const label=document.createElement("label");label.textContent="Geçiş şifresi · 4 rakam";label.style.cssText="color:#e8d7a6;font-size:12px;font-weight:800";
 const input=document.createElement("input");input.type="password";input.inputMode="numeric";input.autocomplete="off";input.maxLength=4;input.placeholder="••••";input.setAttribute("aria-label","Geçiş şifresi");input.style.cssText="width:100%;height:44px;padding:0 12px;border:1px solid #65745e;border-radius:10px;background:#080e0a;color:#f2f4ec;font:700 18px system-ui;letter-spacing:.3em;text-align:center";
 const button=document.createElement("button");button.type="button";button.className="primary";button.textContent="Onayla";
 const feedback=document.createElement("p");feedback.className="mission-feedback";feedback.setAttribute("aria-live","polite");
 button.onclick=()=>acceptPasscode(input,feedback);input.addEventListener("keydown",e=>{if(e.key==="Enter")acceptPasscode(input,feedback)});panel.append(label,input,button,feedback);host.append(panel);logEvent("sifreli_gecis_acildi",{asama:"kart_sorusu"});input.focus({preventScroll:true})
}
function setSuitCopy(){
 document.querySelector(".top-note").textContent="aşk · yılan · dört kart";document.getElementById("snake-final").textContent="Dört kartı aç →";
 document.querySelector(".log-disclosure").textContent="Tıklamalar, yanlışlar ve tuş basımları yerel oturum kaydına girer. Şifre alanındaki tuşlar maskelenir. Kayıt bu sekmede kalır ve yalnızca sen indirince cihazına alınır.";document.querySelector(".time-warning").textContent="Uyarı: Her soru yalnızca bir kez açılır. Açınca seçtiğin süre başlar; süre dolunca kilitlenir. Tıklamalar, tuşlar, yanlışlar ve “Hayır” hareketleri kaydedilir; şifre alanındaki tuşlar maskelenir. Kayıtlar bu sekmede kalır ve yalnızca sen indirince cihazına alınır.";
 const cardBoard=document.querySelector("#card-stage .board-content");cardBoard.querySelector(".board-title").textContent="Dört kart. Şıklı hayat soruları.";cardBoard.querySelector(".board-copy").textContent="Her kart bir hayat senaryosu; seçeneklerin sırası her açılışta karışır. Semboller sınav alanını gösterir.";
 const legend=document.createElement("div");legend.className="suit-legend";legend.setAttribute("aria-label","Kart sembollerinin sınadığı beceriler");legend.style.cssText="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-width:680px;margin:0 auto 18px";
 const items=[["♠ Maça","Kondisyon · hız · güç · dayanıklılık"],["♦ Karo","Matematik · analiz · strateji · soğukkanlılık"],["♥ Kupa","Güven · ihanet · empati · sadakat"],["♣ Sinek","Denge · ekip çalışması · koordinasyon"]];
 items.forEach(([title,copy])=>{const item=document.createElement("div");item.style.cssText="padding:10px;border:1px solid #40513f;border-radius:11px;background:#101913;color:#bbc7b4;font-size:10px;line-height:1.45";const strong=document.createElement("strong");strong.textContent=title;strong.style.cssText="display:block;margin-bottom:3px;color:#e9d7a8;font-size:11px";const span=document.createElement("span");span.textContent=copy;item.append(strong,span);legend.appendChild(item)});
 cardBoard.querySelector(".board-copy").after(legend);
 const mini=document.querySelector("#mini-stage .board-content");mini.querySelector(".eyebrow").textContent="Sinek · ekip koordinasyonu";mini.querySelector(".board-title").textContent="Güvenli rotayı hatırla.";mini.querySelector(".board-copy").textContent="Sisli arazide ekibin rotayı bir kez gösteriyor. 10 adımı ezberle; rota gizlenince aynı sırayla ilerle. Hata olursa ekip baştan başlar.";
 document.getElementById("answer-help").textContent="Atla";document.querySelector("#storm-message strong").textContent="Vazgeçme asla.";document.getElementById("storm-continue").textContent="Devam et →";document.querySelector("#ending .lede").textContent="Dört çoktan seçmeli hayat sorusu ve ekip rotası oyunu bitti. Oturum kayıtları bu sekmede hazır.";
}
function askPassword(){
 if(activeQuestion){mountInlinePasscode(document.getElementById("mission-body"));return}
 setupModal("ŞİFRELİ GEÇİŞ","Takıldın mı?","Soruları geçmek için şifreyi gir.","Şifreyi kimseye göstermiyoruz.");
 const body=document.getElementById("mission-body"),input=document.createElement("input");input.type="password";input.inputMode="numeric";input.autocomplete="off";input.maxLength=4;input.placeholder="Şifre";input.setAttribute("aria-label","Geçiş şifresi");input.style.cssText="display:block;width:100%;height:48px;margin:8px 0 10px;padding:0 13px;border:1px solid #b9bdad;border-radius:12px;font:inherit;font-size:18px;letter-spacing:.3em;text-align:center";
 const button=document.createElement("button");button.type="button";button.className="primary";button.textContent="Onayla";const feedback=document.getElementById("mission-feedback");button.onclick=()=>acceptPasscode(input,feedback);input.addEventListener("keydown",e=>{if(e.key==="Enter")acceptPasscode(input,feedback)});body.append(input,button);logEvent("sifreli_gecis_acildi",{asama:"kart_destesi"});document.getElementById("backdrop").classList.add("open");input.focus({preventScroll:true});
}
function triggerStorm(){
 const storm=document.getElementById("storm-effect");storm.replaceChildren();
 for(let i=0;i<90;i++){const drop=document.createElement("i");drop.className="rain-drop";drop.style.setProperty("--rain-x",Math.random()*110+"%");drop.style.setProperty("--rain-h",18+Math.random()*35+"px");drop.style.setProperty("--rain-speed",.45+Math.random()*.6+"s");drop.style.setProperty("--rain-delay",-Math.random()*2+"s");storm.appendChild(drop)}
 storm.classList.add("on");document.getElementById("storm-message").classList.add("on");
}
document.getElementById("set-time").onclick=setQuestionTime;
document.getElementById("answer-help").onclick=askPassword;
document.getElementById("storm-continue").onclick=()=>{logEvent("firtina_sonrasi_devam");document.getElementById("storm-message").classList.remove("on");document.getElementById("storm-effect").classList.remove("on");startMemory()};
document.getElementById("close").onclick=()=>{if(!activeQuestion)leaveQuestionResult()};
document.getElementById("backdrop").onclick=e=>{if(e.target===e.currentTarget&&!activeQuestion)leaveQuestionResult()};
document.getElementById("download-log").onclick=downloadLog;
document.getElementById("again").onclick=()=>{logEvent("yeniden_basla");try{sessionStorage.removeItem(stateKey)}catch(_){}configured=false;minutesPerQuestion=3;opened=new Set();completed=new Set();miniDone=false;document.getElementById("minutes-input").value="3";document.getElementById("hide-route").hidden=false;document.querySelector(".topbar").style.display="";no.style.left="54%";no.style.top="8px";hint.textContent="Bir cevap seç bakalım…";escapes=0;show("gate")};
setSuitCopy();logEvent("oturum_basladi",{url:location.href});restoreState();makeDeck();resetSnake();
