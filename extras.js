/* 貓咪成語大冒險：新增功能（在主程式之後載入） */
'use strict';
const ADMNAME='貓咪老師';
let ADM_ON=false;
const isAdm=()=>ADM_ON&&!!cur()&&cur().name===ADMNAME;
const idmAt=k=>ALL[IDX[k]];
const owned=()=>Object.keys(cur().m.c).length;

/* ---------- 新增的玩家進度（跟著雲端備份走；不可用巢狀陣列） ---------- */
const X0=()=>({resc:0,sen:0,duel:0,saved:{},badges:{},seen:-1,mute:0,goalWk:'',season:''});
function ex(){const m=cur().m;if(!m.x||typeof m.x!=='object')m.x={};const d=X0();for(const k in d)if(!(k in m.x))m.x[k]=d[k];return m.x}
function xMerge(a,b){if(!b.x||typeof b.x!=='object')return;a.x=Object.assign(X0(),a.x);const A=a.x,B=b.x;
 ['resc','sen','duel','seen'].forEach(k=>{const v=num(B[k]);if(v>A[k])A[k]=v});
 ['saved','badges'].forEach(k=>{if(B[k]&&typeof B[k]==='object')for(const i in B[k])A[k][i]=1});
 ['goalWk','season'].forEach(k=>{if(typeof B[k]==='string'&&B[k]>A[k])A[k]=B[k]});}

/* ---------- 聲音與朗讀 ---------- */
let AC=null;
function sfx(t){if(!cur()||ex().mute)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();AC.resume();
 const N={ok:[660,880],no:[220,180],win:[523,659,784,1047],tap:[500]}[t]||[500];
 N.forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain(),s=AC.currentTime+i*.11;o.type=t==='no'?'triangle':'sine';o.frequency.value=f;g.gain.setValueAtTime(.12,s);g.gain.exponentialRampToValueAtTime(.001,s+.18);o.connect(g);g.connect(AC.destination);o.start(s);o.stop(s+.2)})}catch(e){}}
function say(t){const S=window.speechSynthesis;if(!S)return toast('這個瀏覽器不支援朗讀');S.cancel();const u=new SpeechSynthesisUtterance(String(t));u.lang='zh-TW';u.rate=.9;
 const v=S.getVoices().find(v=>/zh[-_]TW/i.test(v.lang));if(v)u.voice=v;S.speak(u)}
const sayBtn=t=>`<button class="say" data-say="${esc(t)}" onclick="event.stopPropagation();say(this.dataset.say)" aria-label="朗讀">🔊</button>`;
{const o=put;put=function(i){const mis=G&&G.mis,done=G&&G.done,f=G&&Object.keys(G.F).length;o(i);if(!G)return;if(G.done&&!done)sfx('win');else if(G.mis>mis)sfx('no');else if(Object.keys(G.F).length>f)sfx('ok')}}
{const o=fxPick;fxPick=function(i){const x=X,go=x&&x.ans===null&&!x.done&&x.o,ok=go&&x.o[i]===x.q[x.i][1];o(i);if(go)sfx(ok?'ok':'no')}}
{const o=pzCheck;pzCheck=function(){o();if(Z&&Z.ok)sfx('win')}}
{const o=wrResult;wrResult=function(ok){sfx(ok?'ok':'no');o(ok)}}
{const o=addWrong;addWrong=function(k){o(k);if(k in IDX){delete ex().saved[k];opened('rescue')&&toast('有一隻小貓被困住了，到「救救小貓」把牠救出來！')}}}

/* ---------- 共用畫面 ---------- */
const topBar=(t,back)=>`<div class="top"><button class="btn w" onclick="${back||'home()'}">←</button><b style="flex:1;font-size:20px">${t}</b></div>`;
function opts4(k){const a=idmAt(k);let pool=ALL.filter(b=>b[4]===a[4]&&b[0]!==k);if(pool.length<3)pool=ALL.filter(b=>b[0]!==k);return shuf([k].concat(shuf(pool.slice()).slice(0,3).map(b=>b[0])))}

/* ---------- 5. 成語故事與造句 ---------- */
const STORY={
'守株待兔':'宋國有個農夫看到兔子撞上樹根，從此丟下農具天天守在樹旁，再也沒等到兔子，田也荒了。（《韓非子》）',
'亡羊補牢':'有人的羊圈破了，丟了羊，鄰居勸他修補，他不聽；又丟了一隻，他才趕緊修好，之後羊就不再丟了。（《戰國策》）',
'畫蛇添足':'幾個人比賽畫蛇爭一壺酒，最先畫好的人又替蛇添上腳，結果酒被別人拿走了。（《戰國策》）',
'井底之蛙':'井裡的青蛙向海鱉誇耀井裡多快樂，聽了大海的遼闊，才知道自己見識很小。（《莊子》）',
'狐假虎威':'狐狸讓老虎跟在身後走，百獸紛紛逃開，老虎以為大家怕狐狸，其實怕的是老虎。（《戰國策》）',
'杯弓蛇影':'客人看到酒杯裡有蛇影，喝完就病了；後來知道那只是牆上弓的倒影，病就好了。（《晉書》）',
'鷸蚌相爭':'鷸鳥啄蚌肉，蚌夾住鷸嘴，兩邊都不放，結果一起被漁夫抓走。（《戰國策》）',
'驚弓之鳥':'更羸只拉弓不射箭，受過傷的大雁聽到弦聲嚇得掉下來。（《戰國策》）',
'對牛彈琴':'公明儀對著牛彈高雅的曲子，牛照樣低頭吃草；改彈像小牛叫的聲音，牛才豎起耳朵。（《理惑論》）',
'螳臂擋車':'螳螂舉起手臂想擋住車輪，不知道自己根本擋不住。（《莊子》）',
'畫餅充飢':'魏明帝說名聲就像地上畫的餅，看得到不能吃。後來用來比喻用空想安慰自己。（《三國志》）',
'望梅止渴':'曹操行軍找不到水，告訴士兵前面有梅子林，大家想到酸梅流出口水，暫時不渴了。（《世說新語》）',
'懸梁刺股':'孫敬讀書時把頭髮綁在屋梁上，蘇秦想睡時用錐子刺大腿，兩人都很用功。',
'鑿壁偷光':'匡衡家窮沒有燈，在牆上鑿洞，借鄰居的燈光讀書。（《西京雜記》）',
'囊螢映雪':'車胤用袋子裝螢火蟲照明，孫康利用雪地反光讀書。',
'韋編三絕':'孔子反覆讀《易經》，把串竹簡的皮繩翻斷了好幾次。（《史記》）',
'庖丁解牛':'廚師熟悉牛的身體結構，下刀順著縫隙，刀用了十九年還像新的。（《莊子》）',
'胸有成竹':'畫家文同畫竹子前，心裡早就有竹子完整的樣子。',
'洛陽紙貴':'左思寫成《三都賦》，大家搶著抄寫，洛陽的紙因此漲價。（《晉書》）',
'一字千金':'呂不韋把《呂氏春秋》掛在城門上，說誰能增減一個字就賞千金。（《史記》）',
'管鮑之交':'鮑叔牙了解管仲的難處，一直信任他、推薦他，兩人成為知心好友。（《史記》）',
'高山流水':'伯牙彈琴，鍾子期聽得出他想著高山還是流水，是真正的知音。（《列子》）',
'刎頸之交':'廉頗知道錯怪了藺相如，背著荊條道歉，兩人成為生死之交。（《史記》）',
'背水一戰':'韓信讓軍隊背對河水列陣，士兵沒有退路，拚命作戰而獲勝。（《史記》）',
'破釜沉舟':'項羽渡河後打破鍋子、鑿沉船隻，表示只能前進，最後大勝。（《史記》）',
'東山再起':'謝安原本隱居東山，後來出來做官，立下大功。（《晉書》）',
'簞食瓢飲':'孔子稱讚顏回，只有一竹籃飯、一瓢水，住在小巷裡，依然很快樂。（《論語》）',
'不恥下問':'孔子說孔文子聰明又好學，向地位或學識不如自己的人請教，也不覺得丟臉。（《論語》）',
'溫故知新':'孔子說：複習學過的東西，能有新的體會，就可以當別人的老師了。（《論語》）',
'舉一反三':'孔子教學生：告訴他一個角落，他要能推想出另外三個角落。（《論語》）',
'嗟來之食':'饑荒時有人不禮貌地喊餓著的人來吃，那人寧可不吃，也要保有尊嚴。（《禮記》）',
'杏林春暖':'名醫董奉治病不收錢，只請病人康復後種杏樹，幾年後成了一片杏林。'};
{const o=codex;codex=function(f){o(f);if(typeof CV==='number'&&CV>=0){const a=ALL[CV],c=app.querySelector('.cv');if(!c)return;
 const st=STORY[a[0]],d=document.createElement('div');d.innerHTML=`${st?`<div class="story"><b>📜 成語故事</b><p>${st}</p></div>`:''}<p>聽一聽 ${sayBtn(a[0]+'。'+a[2]+'。'+a[3]+(st?'。'+st:''))}</p>`;d.onclick=e=>e.stopPropagation();const b=[...c.children].find(e=>e.tagName==='BUTTON'||e.querySelector('button'));b?c.insertBefore(d,b):c.appendChild(d)}}}

let Q=null;
function quizRender(){const q=Q,it=q.list[q.i],a=idmAt(it),done=q.ans!==null;
 const sen=a[3].split(it).join('＿＿＿＿'),head=q.mode==='sen'?`<p class="sen">${esc(sen)}</p>${sayBtn(a[3].split(it).join('，什麼，'))}`:`<div class="stuck">🌳🙀</div><p class="sen">${esc(a[2])}</p>${sayBtn(a[2])}`;
 app.innerHTML=topBar(q.mode==='sen'?'✍️ 成語造句':'🆘 救救小貓')+`<div class="card" style="text-align:center"><div class="tt">第 ${q.i+1} / ${q.list.length} 題　${q.mode==='sen'?'哪個成語放進句子最合適？':'哪個成語是這個意思？答對就能救下小貓'}</div>${head}<div class="opts">${q.o.map((w,i)=>`<button class="opt sm ${done&&w===it?'right':done&&q.ans===i?'wrong':''}" ${done?'disabled':''} onclick="quizPick(${i})">${w}</button>`).join('')}</div>
 ${done?`<div class="card fb ${q.o[q.ans]===it?'good':'bad'}"><b>${q.o[q.ans]===it?(q.mode==='sen'?'答對了！':'小貓得救了！🐱'):'再想想，下次一定可以'}</b><p><b>${it}</b>：${esc(a[2])}</p></div><button class="btn g" onclick="quizNext()">下一題 ▶</button>`:''}</div>`}
function quizStart(mode,list){Q={mode,list,i:0,ans:null,ok:0,o:opts4(list[0])};SCR=mode==='sen'?'sen':'resc';quizRender()}
function quizPick(i){const q=Q;if(!q||q.ans!==null)return;const k=q.list[q.i],ok=q.o[i]===k,x=ex();q.ans=i;sfx(ok?'ok':'no');stat(ok,1);
 if(ok){q.ok++;unlock(k);gain(2);if(q.mode==='sen')x.sen++;else{x.resc++;x.saved[k]=1}}else addWrong(k);save();push(1);quizRender()}
function quizNext(){const q=Q;q.i++;q.ans=null;if(q.i>=q.list.length){app.innerHTML=topBar('完成')+`<div class="card" style="text-align:center">${capoo('e',150)}<div class="big">${q.ok} / ${q.list.length}</div><button class="btn g" onclick="home()">回首頁</button></div>`;return}q.o=opts4(q.list[q.i]);quizRender()}
function senStart(){if(locked())return lockScreen();const l=shuf(ALL.filter(a=>a[3].includes(a[0])&&a[5]<=2)).slice(0,10).map(a=>a[0]);quizStart('sen',l)}

/* ---------- 9. 答錯時救小貓 ---------- */
const trapped=()=>Object.keys(cur().m.w).filter(k=>k in IDX&&!ex().saved[k]);
function rescue(){if(locked())return lockScreen();SCR='resc';const t=trapped();
 if(!t.length){app.innerHTML=topBar('🆘 救救小貓')+`<div class="card" style="text-align:center">${capoo('h',150)}<p>現在沒有小貓被困住。<br>已經救出 <b>${ex().resc}</b> 隻。</p></div>`;return}
 app.innerHTML=topBar('🆘 救救小貓')+`<div class="card" style="text-align:center"><div class="stuck">${'🌳🙀'.repeat(Math.min(5,t.length))}</div><p>有 <b>${t.length}</b> 隻小貓被答錯的成語困住了。</p><button class="btn g" onclick="quizStart('resc',trapped().slice(0,5))">去救牠們</button><p class="tt">已經救出 ${ex().resc} 隻</p></div>`}

/* ---------- 8. 貓咪圖鑑 ＋ 6. 徽章 ---------- */
const CATS=[['orange','胖橘','愛吃又愛撒嬌的主角','一開始就有',m=>true],['white','雪雪','安靜細心的白貓','收集 10 個成語',m=>Object.keys(m.c).length>=10],['calico','花花','笑咪咪的三花貓','連續玩 3 天',m=>m.best>=3],['cow','哞哞','愛搖鈴鐺的乳牛貓','救出 3 隻小貓',m=>ex().resc>=3],['siamese','小暹','藍眼睛的暹羅貓','收集 40 個成語',m=>Object.keys(m.c).length>=40]];
const BD=[['🌱','成語新手','收集 10 個成語',m=>Object.keys(m.c).length>=10],['📚','成語達人','收集 50 個成語',m=>Object.keys(m.c).length>=50],['🎓','百語大師','收集 100 個成語',m=>Object.keys(m.c).length>=100],['🔥','三天不中斷','連續 3 天',m=>m.best>=3],['🌟','一週好習慣','連續 7 天',m=>m.best>=7],['🧩','填字高手','通過 10 個填字關卡',(m,p)=>Object.keys(p.s).filter(k=>/^\d/.test(k)).length>=10],['🏅','滿星收藏','5 個關卡拿到三顆星',(m,p)=>Object.values(p.s).filter(v=>v===3).length>=5],['✍️','造句小作家','造句答對 20 題',m=>ex().sen>=20],['🆘','救貓英雄','救出 10 隻小貓',m=>ex().resc>=10],['⚔️','親子同樂','完成 3 場雙人對戰',m=>ex().duel>=3]];
function checkBadges(){const p=cur(),x=ex();BD.forEach(b=>{if(!x.badges[b[1]]&&b[3](p.m,p)){x.badges[b[1]]=1;opened('badges')&&toast(b[0]+' 獲得徽章「'+b[1]+'」');save()}})}
function catBook(){SCR='book';const m=cur().m;app.innerHTML=topBar('🐱 貓咪圖鑑')+`<div class="catgrid">${CATS.map(c=>{const ok=c[4](m);return `<div class="card catc ${ok?'':'lk'}"><img alt="" src="img/cat-${c[0]}.webp"><b>${ok?c[1]:'？？？'}</b><small>${ok?c[2]:'解鎖條件：'+c[3]}</small></div>`}).join('')}</div><div class="card" style="margin-top:12px"><b>朋友們</b><div class="catgrid">${FR.map(f=>`<div class="catc ${m.fr[f.id]?'':'lk'}"><div style="font-size:36px">${fArt(f)}</div><small>${m.fr[f.id]?f.n:'友好度 '+f.need}</small></div>`).join('')}</div></div>`}
function badges(){SCR='badge';checkBadges();const x=ex();app.innerHTML=topBar('🏅 徽章')+`<div class="catgrid">${BD.map(b=>`<div class="card catc ${x.badges[b[1]]?'':'lk'}"><div style="font-size:40px">${b[0]}</div><b>${b[1]}</b><small>${b[2]}</small></div>`).join('')}</div>`}

/* ---------- 6. 全體合作目標、家長報表 ---------- */
let GC={t:0,sum:0,n:500};
async function goalLoad(){const el=()=>document.getElementById('goal');const draw=()=>{const e=el();if(!e)return;const pc=Math.min(100,GC.sum/GC.n*100);e.innerHTML=`<b>🤝 大家一起答對 ${GC.sum} / ${GC.n} 題（本週）</b><div class="bar"><i style="width:${pc}%"></i></div>${isAdm()?`<div class="row" style="margin-top:6px"><input id="gn" class="in" inputmode="numeric" placeholder="改目標題數" style="max-width:150px"><button class="btn w" onclick="goalSet()">設定</button></div>`:''}`;
  const x=ex(),wk=monOf(today());if(GC.sum>=GC.n&&x.goalWk!==wk){x.goalWk=wk;gain(30);toast('🎉 全體目標達成！胖橘請你吃肉乾 +30')}};
 if(!DB||isG()){const e=el();if(e)e.style.display='none';return}
 draw();if(Date.now()-GC.t<600000)return;GC.t=Date.now();
 try{const [s,g]=await Promise.all([DB.collection('stats').limit(300).get(),DB.doc('goal/target').get()]);const wk=monOf(today());GC.sum=s.docs.reduce((a,d)=>{const v=d.data()||{};return a+(v.wk===wk?num(v.wc):0)},0);if(g.exists&&num(g.data().n))GC.n=num(g.data().n);draw()}catch(e){}}
async function goalSet(){const n=num(+($('#gn')||{}).value);if(!isAdm()||!n)return toast('請輸入題數');try{await DB.doc('goal/target').set({n,t:Date.now()});GC.n=n;GC.t=0;goalLoad();toast('目標改好了')}catch(e){toast('設定失敗')}}
function rptHTML(k){const m=k.m,x=m.x||{},w=Object.keys(m.w||{}).filter(a=>a in IDX).slice(0,5);
 return `<div class="rpt"><b>📋 學習報表</b><div>造句答對 ${num(x.sen)} 題・救出小貓 ${num(x.resc)} 隻・徽章 ${Object.keys(x.badges||{}).length} 個</div>${w.length?'<div>建議一起複習：</div>'+w.map(a=>`<div>• <b>${a}</b>：${esc(idmAt(a)[2])}</div>`).join(''):'<div>目前沒有需要加強的成語。</div>'}</div>`}

/* ---------- 7. 節日活動 ---------- */
function season(){const t=today(),md=t.slice(5),in_=(a,b)=>t>=a&&t<=b;
 if(md>='12-01'||md<='01-05')return{k:'xmas',n:'聖誕節快樂',e:'❄️',l:['冰天雪地','天寒地凍','歡天喜地','闔家歡樂']};
 if(in_('2027-01-30','2027-02-20'))return{k:'cny',n:'新年快樂',e:'🧧',l:['張燈結綵','萬象更新','熱鬧非凡','闔家歡樂']};
 if(in_('2027-06-02','2027-06-09'))return{k:'dragon',n:'端午節安康',e:'🐉',l:['爭先恐後','齊心協力','全力以赴']};
 if(in_('2027-09-08','2027-09-16'))return{k:'moon',n:'中秋節快樂',e:'🌕',l:['月明星稀','秋高氣爽','闔家歡樂']};
 return null}
function festival(){const S=season();if(!S)return home();SCR='fest';const l=S.l.filter(k=>k in IDX);
 app.innerHTML=topBar(S.e+' '+S.n)+`<div class="card"><p>節日成語，點 🔊 聽一聽、讀一讀。</p>${l.map(k=>`<p><b style="font-size:22px">${k}</b> ${sayBtn(k+'。'+idmAt(k)[2])}<br><span class="tt">${esc(idmAt(k)[2])}</span></p>`).join('')}<div class="row"><button class="btn g" onclick="festDone()">我讀完了 +10 🥩</button></div></div>`}
function festDone(){const x=ex(),S=season();if(x.season===today())toast('今天領過囉');else{x.season=today();S.l.forEach(k=>k in IDX&&unlock(k));gain(10);sfx('win');toast('節日禮物 +10 🥩')}home()}
function snow(){let e=document.getElementById('snow');const S=season();if(!S){e&&e.remove();return}if(e)return;e=document.createElement('div');e.id='snow';e.setAttribute('aria-hidden','true');
 e.innerHTML=Array.from({length:12},(_,i)=>`<i style="left:${(i*83)%96}%;animation-delay:-${(i*1.7)%9}s;animation-duration:${8+i%5}s">${S.e}</i>`).join('');document.body.appendChild(e)}

/* ---------- 11. 同一台平板雙人對戰 ---------- */
let DU=null;
function duel(){if(locked())return lockScreen();SCR='duel';app.innerHTML=topBar('⚔️ 雙人對戰')+`<div class="card" style="text-align:center"><p>平板平放在兩人中間，一人一邊。<br>看到意思，先點對成語的人得分，點錯要等下一題。共 7 題。</p><button class="btn g" onclick="duelStart()">開始</button></div>`}
function duelStart(){DU={list:shuf(ALL.filter(a=>a[5]<=2)).slice(0,7).map(a=>a[0]),i:0,s:[0,0]};duelQ()}
function duelQ(){const d=DU,k=d.list[d.i];d.o=[opts4(k)];d.o.push(shuf(d.o[0].slice()));d.out=[0,0];d.win=null;duelDraw()}
function duelDraw(){const d=DU,k=d.list[d.i],a=idmAt(k),over=d.win!==null;let el=document.getElementById('duel');if(!el){el=document.createElement('div');el.id='duel';document.body.appendChild(el)}
 el.innerHTML=[1,0].map(p=>`<div class="half ${p?'flip':''}"><div class="tt">${p?'紅隊':'藍隊'} ${d.s[p]} 分　第 ${d.i+1}/7 題</div><p class="sen">${esc(a[2])}</p><div class="opts">${d.o[p].map((w,i)=>`<button class="opt sm ${over&&w===k?'right':''}" ${over||d.out[p]?'disabled':''} onclick="duelPick(${p},${i})">${w}</button>`).join('')}</div>${over?`<b>${d.win<0?'這題沒有人得分':d.win===p?'你得分了！':'對方得分'}</b>`:d.out[p]?'<b>等下一題喔</b>':''}</div>`).join('<div class="mid"><button class="btn w" onclick="duelQuit()">✕ 離開</button></div>')}
function duelPick(p,i){const d=DU;if(!d||d.win!==null||d.out[p])return;const ok=d.o[p][i]===d.list[d.i];sfx(ok?'ok':'no');
 if(ok){d.s[p]++;d.win=p}else{d.out[p]=1;if(d.out[1-p])d.win=-1}duelDraw();if(d.win!==null)d.tm=setTimeout(()=>{if(DU!==d)return;if(++d.i>=7)duelEnd();else duelQ()},2000)}
function duelQuit(){if(DU)clearTimeout(DU.tm);DU=null;const el=document.getElementById('duel');el&&el.remove();home()}
function duelEnd(){const s=DU.s;duelQuit();ex().duel++;save();sfx('win');SCR='duel';app.innerHTML=topBar('⚔️ 對戰結束')+`<div class="card" style="text-align:center">${capoo('e',150)}<div class="big">藍 ${s[0]}：紅 ${s[1]}</div><p>${s[0]===s[1]?'平手！兩隊都很棒':(s[0]>s[1]?'藍隊':'紅隊')+'獲勝！'}</p><div class="row"><button class="btn g" onclick="duelStart()">再比一次</button><button class="btn w" onclick="home()">回首頁</button></div></div>`}

/* ---------- 12. 老師出題、列印學習單 ---------- */
function crossGen(words){const g={},use={},pl=[];
 const at=(r,c)=>g[r+','+c];
 const fit=(w,r,c,d)=>{const dr=d?1:0,dc=d?0:1,n=w.length;if(at(r-dr,c-dc)||at(r+dr*n,c+dc*n))return -1;let x=0;
  for(let i=0;i<n;i++){const R=r+dr*i,C=c+dc*i,v=at(R,C);if(v){if(v!==w[i]||use[R+','+C].includes(d))return -1;x++}else if(at(R+dc,C+dr)||at(R-dc,C-dr))return -1}return x};
 const set=(w,r,c,d)=>{for(let i=0;i<w.length;i++){const k=(r+(d?i:0))+','+(c+(d?0:i));g[k]=w[i];(use[k]=use[k]||[]).push(d)}pl.push({w:w.join(''),r,c,d})};
 words.forEach((s,n)=>{const w=[...s];if(!n)return set(w,0,0,0);let best=null;
  Object.keys(g).forEach(k=>{const[r,c]=k.split(',').map(Number);w.forEach((ch,i)=>{if(ch!==g[k])return;const d=use[k].includes(0)?1:0,R=r-(d?i:0),C=c-(d?0:i),x=fit(w,R,C,d);
   if(x>0){const all=Object.keys(g).map(a=>a.split(',').map(Number)),cs=all.map(a=>a[1]).concat(C,C+(d?0:3)),width=Math.max(...cs)-Math.min(...cs)+1,score=x*100-width;if(width<=9&&(!best||score>best.s))best={r:R,c:C,d,s:score}}})});
  if(best)set(w,best.r,best.c,best.d);else{const at_=Object.keys(g).map(a=>a.split(',').map(Number)),r0=Math.min(...at_.map(a=>a[0])),r1=Math.max(...at_.map(a=>a[0])),c0=Math.min(...at_.map(a=>a[1])),c1=Math.max(...at_.map(a=>a[1]));let put_=null;
   for(let R=r0;R<=r1+2&&!put_;R++)for(let C=c0;C<=c0+5&&!put_;C++)if(Math.max(c1,C+3)-c0<9&&fit(w,R,C,0)===0)put_=[R,C];
   put_=put_||[r1+2,c0];set(w,put_[0],put_[1],0)}});
 const ks=Object.keys(g).map(a=>a.split(',').map(Number)),mr=Math.min(...ks.map(a=>a[0])),mc=Math.min(...ks.map(a=>a[1]));
 pl.forEach(p=>{p.r-=mr;p.c-=mc});
 const rows=Math.max(...ks.map(a=>a[0]))-mr+1,cols=Math.max(...ks.map(a=>a[1]))-mc+1,b={};
 pl.forEach(p=>{const cells=[0,1,2,3].map(i=>[p.r+(p.d?i:0),p.c+(p.d?0:i)]);let have=cells.filter(a=>b[a]).length;shuf(cells.slice()).forEach(a=>{if(have<2&&!b[a]){b[a]=a;have++}})});
 return{d:2,rows,cols,w:pl.map(p=>[words.indexOf(p.w),p.r,p.c,p.d]),b:Object.values(b)}}
let TL=null;
const canMake=()=>{const p=cur();return !!p&&(isAdm()||p.role==='teacher')};
function lvScreen(){SCR='lv';const mk=canMake();
 app.innerHTML=topBar('🍎 老師出題')+`<div class="card"><b>用代碼玩老師出的關卡</b><div class="row" style="margin-top:8px"><input id="lc" class="in" maxlength="5" placeholder="5 碼關卡代碼" style="text-transform:uppercase;text-align:center"><button class="btn g" onclick="lvLoad()">開始</button></div><div id="msg" style="margin-top:8px"></div></div>`+
 (mk?`<div class="card" style="margin-top:12px"><b>自己出一關（4～10 個成語）</b><textarea id="lw" class="in" rows="4" style="width:100%;box-sizing:border-box;margin:8px 0" placeholder="用空格或頓號分開，例如：守株待兔、亡羊補牢"></textarea><div class="row">${SC.map((s,i)=>`<button class="btn w" onclick="lvRand(${i})">${s.e} 抽 6 個</button>`).join('')}</div><div class="row" style="margin-top:10px"><button class="btn g" onclick="lvMake()">做成關卡</button></div></div>`:'')}
function lvRand(i){$('#lw').value=shuf(ALL.filter(a=>a[4]===i)).slice(0,6).map(a=>a[0]).join('、')}
function lvOpen(o){const ids=o.words.map(k=>{let i=W.findIndex(w=>w[0]===k);if(i<0){const a=idmAt(k);W.push([a[0],a[1],a[2]]);i=W.length-1}return i});
 SC.t={n:'老師出的題',e:'🍎',lv:[Object.assign({},o.L,{w:o.L.w.map(w=>[ids[w[0]],w[1],w[2],w[3]])})]};TL=o}
async function lvMake(){if(!canMake())return;const words=[...new Set(($('#lw').value||'').split(/[\s、，,。]+/).filter(Boolean))],bad=words.filter(k=>!(k in IDX));
 if(bad.length)return note('題庫裡沒有：'+bad.join('、'));if(words.length<4||words.length>10)return note('請選 4～10 個成語');
 const o={words,L:crossGen(words)};lvOpen(o);let code='';
 if(DB&&!isG())try{for(let i=0;i<6&&!code;i++){let c='';for(let j=0;j<5;j++)c+=AB[Math.floor(Math.random()*32)];if(!(await DB.doc('lv/'+c).get()).exists)code=c}if(code)await DB.doc('lv/'+code).set({j:JSON.stringify(o),by:cur().name,t:Date.now()})}catch(e){code=''}
 app.innerHTML=topBar('🍎 關卡做好了','lvScreen()')+`<div class="card" style="text-align:center">${code?`<p>學生在「老師出題」輸入代碼：</p><div class="st" style="letter-spacing:8px;color:var(--blue)">${code}</div>`:'<p>雲端暫時存不了，仍可試玩和列印。</p>'}<div class="row"><button class="btn g" onclick="play('t',0)">試玩</button><button class="btn w" onclick="lvPrint()">🖨 列印學習單</button></div></div>`}
function lvPrint(){playG('t',0,0);PVB='lvScreen()';pv()}
async function lvLoad(){const c=($('#lc').value||'').trim().toUpperCase();if(c.length!==5)return note('請輸入 5 碼');if(!DB)return note('雲端目前連不上');
 try{const d=await DB.doc('lv/'+c).get();if(!d.exists)return note('找不到這個代碼');const o=JSON.parse(d.data().j);
  if(!Array.isArray(o.words)||o.words.some(k=>!(k in IDX)))return note('這個關卡讀不出來');lvOpen(o);play('t',0)}catch(e){note('讀取失敗，請再試一次')}}

/* ---------- 2. 管理者：只有貓咪老師，密碼由老師自己設定 ---------- */
async function admLogin(){SCR='admlogin';app.innerHTML=topBar('🛡️ 管理者登入','login()')+'<div class="card" style="text-align:center">連線中…</div>';
 for(let i=0;i<20&&!DB;i++)await new Promise(r=>setTimeout(r,400));
 let first=false;try{first=!(await DB.doc('sec/pw').get()).exists}catch(e){app.innerHTML=topBar('🛡️ 管理者登入','login()')+'<div class="card">雲端目前連不上，請稍後再試。</div>';return}
 app.innerHTML=topBar('🛡️ 管理者登入','login()')+`<div class="card"><p>${first?'第一次使用：請自己設定管理者密碼（至少 8 個字），輸入兩次。':'請輸入管理者密碼。'}</p><input id="ap" type="password" class="in" style="width:100%;box-sizing:border-box" autocomplete="${first?'new-password':'current-password'}">${first?'<input id="ap2" type="password" class="in" style="width:100%;box-sizing:border-box;margin-top:8px" placeholder="再輸入一次" autocomplete="new-password">':''}<div class="row" style="margin-top:10px"><button class="btn g" onclick="admGo(${first?1:0})">${first?'設定並登入':'登入'}</button></div><div id="msg" style="margin-top:8px"></div></div>`}
async function admGo(first){const v=$('#ap').value;if(first){if(v.length<8)return note('至少 8 個字');if(v!==$('#ap2').value)return note('兩次不一樣')}note('登入中…');
 const h=await pbk(v);if(!h)return note('這個瀏覽器無法登入管理者');
 try{const d=await DB.doc('sec/pw').get();
  if(first){if(d.exists)return note('密碼已經設定過了');await DB.doc('sec/pw').set({h,t:Date.now()})}else if(!d.exists||d.data().h!==h)return note('密碼不對');
  const ak=await akOf(ADMNAME);let i=PL.list.findIndex(p=>p.name===ADMNAME);if(i<0){PL.list.push(ensure({name:ADMNAME,role:'teacher',s:{},code:null}));i=PL.list.length-1}
  const p=PL.list[i];p.role='teacher';p.ak=ak;p.v=1;
  const a=await DB.doc('acct/'+ak).get();if(a.exists&&a.data().c)p.code=a.data().c;
  if(p.code){const s=await DB.doc('saves/'+p.code).get();if(s.exists){merge(p.s,clean(s.data().s));mergeM(p.m,s.data().m)}}
  ADM_ON=true;PL.cur=i;
  if(!p.code){p.code=await newCode();await DB.doc('acct/'+ak).set({n:ADMNAME,r:'teacher',h:'admin',c:p.code,v:1,t:Date.now()});await push(1)}
  save();home()}catch(e){note('登入失敗，請稍後再試')}}
{const o=login;login=function(){ADM_ON=false;duelCleanup();o()}}
function duelCleanup(){if(DU){clearTimeout(DU.tm);DU=null}const el=document.getElementById('duel');el&&el.remove()}
{const o=admRender;admRender=function(){o();const b=app.querySelector('.top button');if(b)b.setAttribute('onclick','home()')}}

/* ---------- 3. 依等級逐步開放、「？」說明 ---------- */
// 等級 = 通過的填字關卡數。管理者（貓咪老師登入後）不受限；填字冒險、老師出題一開始就能玩。
const OPEN=[[1,['codex','festival'],'成語圖鑑、節日成語'],[2,['fxStart','senStart'],'火眼金睛、成語造句'],[3,['rvHome','rescue'],'溫故知新、救救小貓'],[4,['house','catBook','badges'],'胖橘小屋、貓咪圖鑑、徽章'],[5,['pzList','wrStart'],'每日看圖猜成語、龍飛鳳舞'],[6,['daily','buyBag'],'今日任務、睡袋'],[7,['duel','printMenu'],'雙人對戰、列印學習單'],[8,['fsOpen','hb','goal'],'玩家好友、英雄榜、大家一起的目標']];
const NEED={};OPEN.forEach(o=>o[1].forEach(f=>NEED[f]=o[0]));
const cleared=()=>Object.keys(cur().s).filter(k=>/^\d/.test(k)).length;
const opened=f=>isAdm()||cleared()>=(NEED[f]||0);
function gate(){if(isAdm())return;const n=cleared();
 app.querySelectorAll('button[onclick]').forEach(b=>{if(!opened(b.getAttribute('onclick').split('(')[0]))b.remove()});
 if(!opened('daily')){app.querySelectorAll('.card>b').forEach(b=>{if(b.textContent.includes('今日任務'))b.parentNode.remove()});
  app.querySelectorAll('.cap .chip').forEach(c=>{if(/連續|睡袋/.test(c.textContent))c.remove()});
  const h=app.querySelector('.cap .chips+.tt');h&&h.remove()}
 if(!opened('goal')){const g=document.getElementById('goal');g&&g.remove()}
 app.querySelectorAll('.g2').forEach(g=>{if(!g.children.length)g.remove()});
 const nx=OPEN.find(o=>o[0]>n),c=app.querySelector('.card.cap');
 if(nx&&c)c.insertAdjacentHTML('afterend',`<div class="card nx" style="margin-top:12px;text-align:center"><b>⭐ 等級 ${n}</b><div class="tt">再通過 ${nx[0]-n} 個填字關卡，開放：${nx[2]}</div><div class="row" style="justify-content:center"><button class="btn g" onclick="scenes()">去闖關</button></div></div>`)}
function popup(title,body,go){const d=document.createElement('div');d.className='mo lvup';d.innerHTML=`<div class="card">${capoo('h',120)}<h2>${title}</h2><p style="line-height:1.8">${body}</p><div class="row" style="justify-content:center">${go?'<button class="btn g" onclick="scenes()">去闖關</button>':''}<button class="btn w">知道了</button></div></div>`;document.body.appendChild(d);d.addEventListener('click',e=>{if(e.target.closest('button'))d.remove()})}
function announce(){if(isAdm())return;const x=ex(),n=cleared(),last=OPEN[OPEN.length-1][0];
 if(x.seen<0){x.seen=n;save();if(n>=last)return;
  return n?popup('玩法會跟著等級開放',`你現在是等級 ${n}。多通過幾個填字關卡，其他玩法就會一個一個打開。`,1):popup('嗨，我是胖橘！','先玩「填字冒險」，<br>每過一關就會打開新玩法。',1)}
 if(n>x.seen){const got=OPEN.filter(o=>o[0]>x.seen&&o[0]<=n);x.seen=n;save();if(got.length)popup('🎉 新玩法開放！',got.map(o=>'<b>'+o[2]+'</b>').join('<br>'))}}
const HELP={home:'這裡是首頁。先玩「填字冒險」，每過一關就會打開新玩法。',scenes:'選一個主題，再選關卡。',levels:'點一個關卡開始。',play:'先點空格，再點下面的字。想不到可以按「提示」，按 🔊 可以聽題目。',fx:'兩個字很像，選出正確的那一個。',sen:'讀句子，選出最合適的成語。',resc:'答對成語，就能救下被困住的小貓。',pzlist:'點日期看圖猜成語。',pz:'看圖，把四個字依序排好。',wr:'用手指把缺的字寫出來。',rvhome:'複習以前答錯的成語。',rv:'複習以前答錯的成語。',house:'用肉乾買衣服和家具，友好度夠了可以邀請朋友。',codex:'點學會的成語卡，可以看意思、例句和故事。',fs:'和家人朋友加好友、互送道具。',hb:'看看誰答對最多。',book:'達成條件就能認識新的貓咪。',badge:'完成目標拿徽章。',duel:'兩個人面對面，先答對的得分。',lv:'輸入老師給的代碼開始玩。',admlogin:'只有老師本人需要登入這裡。',lock:'今天的任務完成了，讓眼睛休息，明天再來。',av:'選一個大頭貼。',pmenu:'選一種學習單，印出來在紙上玩。',print:'按「列印」，或用瀏覽器選單列印。',board:'看看大家的挑戰分數。',fest:'點 🔊 聽節日成語，讀完可以領肉乾。',login:'選身分登入。玩家用名字和生日 4 碼。',cloud:'5 碼備份碼可以在別的裝置載入進度。',par:'綁定孩子後可以看學習狀況。'};
function helpOpen(){const d=document.createElement('div');d.className='mo';const t=SCR==='home'&&opened('daily')?'這裡是首頁。「今日任務」做完會得到肉乾。':HELP[SCR]||'按左上角的 ← 可以回上一頁。';d.innerHTML=`<div class="card">${capoo('n',90)}<p style="line-height:1.7">${t}</p><div class="row"><button class="btn g">知道了</button></div></div>`;document.body.appendChild(d);d.addEventListener('click',e=>{if(e.target===d||e.target.closest('button'))d.remove()})}
{const b=document.createElement('button');b.id='helpb';b.className='no';b.textContent='？';b.setAttribute('aria-label','說明');b.onclick=helpOpen;document.body.appendChild(b)}

/* ---------- 首頁加上新功能 ---------- */
function muteToggle(){const x=ex();x.mute=x.mute?0:1;save();home()}
{const o=home;home=function(){duelCleanup();o();const x=ex(),S=season(),t=trapped().length;
 const top=app.querySelector('.top');if(S&&top)top.insertAdjacentHTML('afterend',`<button class="fest" onclick="festival()">${S.e} ${S.n}！點我認識節日成語 ${S.e}</button>`);
 const card=(f,e,n,d)=>`<button class="sc" onclick="${f}"><div class="em">${e}</div><b>${n}</b><small>${d}</small></button>`;
 app.insertAdjacentHTML('beforeend',`<div class="card" id="goal" style="margin-top:12px"></div><div class="g2" style="margin-top:12px">${card('senStart()','✍️','成語造句','把成語放進句子')}${card('rescue()','🆘','救救小貓',t?t+' 隻等你救':'目前都平安')}${card('duel()','⚔️','雙人對戰','同一台平板一起比')}${card('lvScreen()','🍎','老師出題','輸入代碼來挑戰')}${card('catBook()','🐱','貓咪圖鑑','收集可愛貓咪')}${card('badges()','🏅','徽章',Object.keys(x.badges).length+' / '+BD.length)}</div><div class="row" style="margin-top:12px"><button class="btn w" onclick="muteToggle()">${x.mute?'🔇 聲音已關':'🔊 聲音開著'}</button></div>`);
 gate();checkBadges();if(opened('goal'))goalLoad();snow();announce()}}
