/* ============================================================
   ドリル共通エンジン（世界史ドリルと共通。prefix で学習記録の保存名を分ける）
   すべてのドリルがこのファイルで動きます（画面・採点・復習・記録は共通）。
   各ドリルのフォルダには data.js（データ）／gen.js（問題づくり）／main.js（設定）だけを置きます。
   ============================================================ */
const $=id=>document.getElementById(id);
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const setLS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const uniq=a=>[...new Set(a)];


/* 誤りの報告：文章をコピー（または共有）して、先生に送る。端末内にも記録する */
async function reportQ(id,q){
 const st=h=>String(h).replace(/<[^>]+>/g,'').replace(/\s+/g,' ');
 const note=prompt('どこがおかしいと思いますか？（書かなくてもOKです）','');if(note===null)return null;
 const text=`【日本史ドリル 誤り報告】\nID: ${id}\n問題: ${st(q.p).slice(0,200)}\n正解: ${st(q.a)}\nコメント: ${note}`;
 const L=LS('nihonshi-reports',[]);L.unshift({id,d:Date.now(),n:note});setLS('nihonshi-reports',L.slice(0,200));
 try{if(navigator.share){await navigator.share({text});return 'shared'}}catch(e){if(e&&e.name==='AbortError')return 'shared'}
 try{await navigator.clipboard.writeText(text);return 'copied'}catch(e){prompt('この文章をコピーして、先生に送ってください',text);return 'copied'}
}

/* ===== 正解・まちがいの演出 ===== */
/* 正解の演出（クラッカー・紙ふぶき・くす玉）。設定でオフにできる。 */
const FX=(()=>{
 const COL=['#ff4d6d','#ffd23f','#3bceac','#4d9de0','#a06cd5','#ff9f1c','#ffffff'];
 let cv,cx,ps=[],raf=0,W=0,H=0;
 const on=()=>{try{const v=localStorage.getItem('nihonshi-drill-fx');if(v)return JSON.parse(v)!=='off'}catch(e){}return !(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)};
 function init(){if(cv)return;cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');cv.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:9999';document.body.appendChild(cv);cx=cv.getContext('2d');rs();addEventListener('resize',rs)}
 function rs(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0)}
 const R=(a,b)=>a+Math.random()*(b-a);
 function add(x,y,ang,sp,n,kind){for(let i=0;i<n;i++){const a=ang+R(-.45,.45),s=R(.45,1)*sp;ps.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,w:R(6,12),h:R(10,20),r:R(0,6.3),vr:R(-.3,.3),c:COL[(Math.random()*COL.length)|0],life:R(70,120),t:0,k:kind||0})}}
 function loop(){cx.clearRect(0,0,W,H);ps=ps.filter(p=>p.t<p.life&&p.y<H+40);for(const p of ps){p.t++;p.vy+=.28;p.vx*=.985;p.vy*=.985;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;cx.save();cx.globalAlpha=Math.min(1,(p.life-p.t)/25);cx.translate(p.x,p.y);cx.rotate(p.r);cx.fillStyle=p.c;if(p.k===2){cx.fillRect(-p.w/2,-p.h/2,p.w,p.h)}else if(p.k===1){cx.beginPath();cx.arc(0,0,p.w/2,0,6.3);cx.fill()}else cx.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.abs(Math.cos(p.r*2)+.3));cx.restore()}
  raf=ps.length?requestAnimationFrame(loop):0}
 function run(){if(!raf)raf=requestAnimationFrame(loop)}
 function banner(txt,big){document.querySelectorAll('.fxb').forEach(e=>e.remove());const d=document.createElement('div');d.className='fxb';d.textContent=txt;d.style.cssText='position:fixed;left:50%;top:'+(big?'38%':'30%')+';transform:translate(-50%,-50%) scale(.2);font:900 '+(big?'38':'30')+'px/1.25 sans-serif;color:#fff;background:linear-gradient(135deg,#ff4d6d,#ff9f1c);padding:.25em .7em;border-radius:.6em;border:4px solid #fff;box-shadow:0 8px 30px rgba(0,0,0,.35);z-index:10000;pointer-events:none;width:max-content;max-width:92vw;text-align:center;box-sizing:border-box;transition:transform .35s cubic-bezier(.2,1.6,.4,1),opacity .4s';document.body.appendChild(d);requestAnimationFrame(()=>{d.style.transform='translate(-50%,-50%) scale(1) rotate(-3deg)'});setTimeout(()=>{d.style.opacity='0'},big?1700:1100);setTimeout(()=>d.remove(),big?2200:1600)}
 /* 毎回の正解：左右下からクラッカー＋紙ふぶき */
 function pop(txt,lv){if(!on())return;init();lv=lv||1;const m=[0,.6,1,1.5,2.2][lv]||1;add(0,H*.9,-1.0,20+lv*3,Math.round(26*m));add(W,H*.9,-Math.PI+1.0,20+lv*3,Math.round(26*m));if(lv>=2)add(W/2,H*.35,-Math.PI/2,13,Math.round(20*m),1);if(lv>=3){add(0,H*.5,-.5,18,30);add(W,H*.5,-Math.PI+.5,18,30)}if(lv>=4){add(W/2,H*.1,Math.PI/2,14,80)}banner(txt||'🎉 正解！',lv>=3);run()}
 /* まちがい：しょんぼり＋はげまし（派手にしない） */
 function oops(txt,lost){if(!on())return;init();document.querySelectorAll('.fxb').forEach(e=>e.remove());const d=document.createElement('div');d.className='fxb';d.textContent=txt;d.style.cssText='position:fixed;left:50%;top:30%;transform:translate(-50%,-50%);font:800 26px/1.3 sans-serif;color:#fff;background:#4d6a8f;padding:.3em .8em;border-radius:.6em;border:4px solid #fff;box-shadow:0 8px 24px rgba(0,0,0,.3);z-index:10000;pointer-events:none;width:max-content;max-width:90vw;text-align:center;box-sizing:border-box;transition:opacity .4s';document.body.appendChild(d);
  d.animate([{transform:'translate(-50%,-50%) translateX(0)'},{transform:'translate(-50%,-50%) translateX(-12px)'},{transform:'translate(-50%,-50%) translateX(12px)'},{transform:'translate(-50%,-50%) translateX(-8px)'},{transform:'translate(-50%,-50%) translateX(8px)'},{transform:'translate(-50%,-50%) translateX(0)'}],{duration:450});
  /* 雨つぶ（青い小さなしずく）を上から */
  for(let i=0;i<(lost?34:20);i++)ps.push({x:R(0,W),y:R(-80,0),vx:0,vy:R(2,5),w:4,h:12,r:0,vr:0,c:'#7aa7d9',life:90,t:0,k:2});
  setTimeout(()=>{d.style.opacity='0'},1300);setTimeout(()=>d.remove(),1800);run()}
 /* 連続正解・全問正解：くす玉が割れる */
 function big(txt){if(!on())return;init();const k=document.createElement('div');k.textContent='🎊';k.style.cssText='position:fixed;left:50%;top:-60px;transform:translateX(-50%);font-size:84px;z-index:10000;pointer-events:none;transition:top .5s cubic-bezier(.3,1.3,.5,1),opacity .3s';document.body.appendChild(k);
  requestAnimationFrame(()=>{k.style.top='12%'});
  setTimeout(()=>{add(W/2,H*.16,Math.PI/2,13,90);add(W/2,H*.16,Math.PI/2-.9,15,50);add(W/2,H*.16,Math.PI/2+.9,15,50);add(0,H*.9,-1.0,28,60);add(W,H*.9,-Math.PI+1.0,28,60);add(W/2,H*.5,-Math.PI/2,16,40,1);banner(txt||'🎊 くす玉 かっこいい！',true);k.style.opacity='0';run()},650);
  setTimeout(()=>{add(0,H*.85,-1.1,26,40);add(W,H*.85,-Math.PI+1.1,26,40);run()},1300);setTimeout(()=>k.remove(),1500)}
 return {pop,big,oops,on};
})();

/* cfg: {key, app, title, sub, rule?, src, T, MODES, Q, build?, stepsFor?, steps?, items?, listLabel?, listTitle?} */
function Drill(cfg){
 const {key,T,MODES,Q}=cfg,tag=(cfg.prefix||'kobun')+'-'+cfg.app;
 let P=cfg.loadP?cfg.loadP():LS(key,{}),run=null,F=LS(key+'-f','all');
 const saveP=()=>cfg.saveP?cfg.saveP(P):setLS(key,P);
 const inF=q=>F==='all'||q.f===F||q.f==='*';
 const mastered=id=>(P[id]?.s||0)>=2;
 const pct=(m,n)=>n?m/n*100:0;
 const stat=ids=>({n:ids.length,m:ids.filter(mastered).length});
 const TAGS=[['u','うろ覚え'],['y','年号・数字'],['k','用語の混同'],['r','読みちがい']];
 const wsc=id=>{const p=P[id]||{},t=p.tg||{};return (p.w||0)+(t.u||0)*.5+(t.y||0)*.25+(t.k||0)*.25-(t.r||0)*.5};
 const weakQ=()=>Q.filter(q=>inF(q)&&(P[q.id]?.w||0)>0&&!mastered(q.id)).sort((a,b)=>(wsc(b.id)-wsc(a.id))||((P[a.id].s||0)-(P[b.id].s||0)));
 const ofType=t=>t==='weak'?weakQ():Q.filter(q=>inF(q)&&(t==='all'?true:t==='wrong'?(P[q.id]?.last==='ng'):q.t===t));
 const esc=s=>String(s).replace(/"/g,'&quot;');
 /* ハブ画面の進捗表示用に、習得数を保存 */
 const sync=()=>{const s=stat(Q.map(q=>q.id));setLS((cfg.prefix||'kobun')+'-hub-'+cfg.app,{m:s.m,n:s.n})};
 const defBuild=q=>q.fixed&&q.o?q.o.slice():shuf([q.a,...q.d.slice(0,3)]);

 function home(){
  const all=stat(Q.filter(inF).map(q=>q.id)),wr=ofType('wrong').length,wk=weakQ().length;sync();
  $('app').innerHTML=`
  <a class="hubback" href="../">◀ ${cfg.hubName||'ドリル一覧'}</a>
  <header class="top"><div><h1>${cfg.title}</h1><div class="sub">${cfg.sub}</div></div>
  <div class="total"><b>${all.m}</b> / ${all.n} 問 習得<div class="bar"><i style="width:${pct(all.m,all.n)}%"></i></div></div></header>
  ${cfg.rule?`<div class="rule">${cfg.rule}</div>`:''}
  ${cfg.filters?`<h2>${cfg.filterLabel||'地域でしぼる'}</h2><div class="chips">${cfg.filters.map(f=>`<button class="chip${F===f[0]?' on':''}" data-f="${f[0]}">${f[1]}</button>`).join('')}</div>`:''}
  <div class="row2"><button class="big" data-go="all">ぜんぶ混ぜて10問</button><button class="big ghost" data-go="wrong" ${wr?'':'disabled'}>${wr?`復習する<small>まちがえた問題 あと${wr}問（最大10問）</small>`:`復習する<small>復習する問題はありません</small>`}</button></div>
  <div class="row2"><button class="big ghost" data-go="weak" ${wk?'':'disabled'}>${wk?`苦手な問題に挑戦<small>まちがえが多く、まだ習得していない問題 ${wk}問から10問</small>`:`苦手な問題に挑戦<small>まだ苦手な問題はありません</small>`}</button><button class="big ghost" id="dsh">弱点を見る<small>時代別・種類別の習得と正答率</small></button></div>
  ${cfg.link?`<div class="row2"><button class="big ghost" id="lnk">${cfg.link.label}<small>${cfg.link.sub||''}</small></button></div>`:''}
  <h2>種類をえらぶ</h2><div class="grid">${MODES.map((t,i)=>{const s=stat(ofType(t).map(q=>q.id));
   return `<button class="card" data-go="${t}" ${s.n?'':'disabled'}><span class="ic">${T[t].ic}</span><span class="tx"><b>${i+1}　${T[t].name}</b><small>${T[t].desc}</small>
   <span class="n">${s.m} / ${s.n} 習得</span><span class="bar"><i style="width:${pct(s.m,s.n)}%"></i></span></span></button>`}).join('')}</div>
  ${cfg.items?`<div class="row2"><button class="big ghost" id="lst">${cfg.listLabel}</button></div>`:''}
  <div class="tools"><button class="btn" id="exp">記録を書き出す</button><button class="btn" id="imp">記録を読み込む</button><button class="btn" id="rst">記録をリセット</button><button class="btn" id="fxb">演出：${FX.on()?'オン':'オフ'}</button></div>
  <div id="bk" hidden><div id="bkh" class="sub"></div><textarea id="bkt" rows="4"></textarea><div class="tools"><button class="btn" id="bkok"></button><button class="btn" id="bkx">閉じる</button><span id="bkm"></span></div></div>
  <p class="foot">${cfg.src}<br>まちがえた問題は自動で記録され、正解すると記録から消えます。記録はこの端末のブラウザに保存されます。2回続けて正解すると「習得」になります。</p>`;
  document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>start(b.dataset.go));
  $('fxb').onclick=()=>{setLS('nihonshi-drill-fx',FX.on()?'off':'on');home();if(FX.on())FX.pop('🎉 演出オン！')};
  document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{F=b.dataset.f;setLS(key+'-f',F);home()});
  if(cfg.items)$('lst').onclick=list;
  $('dsh').onclick=dash;if(cfg.link)$('lnk').onclick=()=>{location.href=cfg.link.href};
  backup();
 }

 /* 弱点を見る：時代（テーマ）別・種類別・時代×種類マップ・苦手トップ */
 function dash(){
  const rows=(cfg.filters||[]).filter(f=>f[0]!=='all');
  const agg=qs=>{let m=0,a=0,w=0;qs.forEach(q=>{const p=P[q.id];if(mastered(q.id))m++;if(p){a+=p.n||0;w+=p.w||0}});return{n:qs.length,m,a,w,acc:a?(a-w)/a:null}};
  const lv=g=>g.a?(g.acc>=.85?4:g.acc>=.7?3:g.acc>=.5?2:1):0;
  const accT=g=>g.a?Math.round(g.acc*100)+'%':'—';
  const tot=agg(Q),txt=h=>String(h).replace(/<[^>]+>/g,'').replace(/\s+/g,' ');
  const rowAgg=rows.map(r=>[r,agg(Q.filter(q=>q.f===r[0]))]).filter(x=>x[1].n);
  const typeAgg=MODES.map(t=>[t,agg(Q.filter(q=>q.t===t))]).filter(x=>x[1].n);
  const bar=g=>`<span class="bar"><i style="width:${pct(g.m,g.n)}%"></i></span>`;
  const weakest=(arr,min)=>arr.filter(x=>x[1].a>=min).sort((a,b)=>a[1].acc-b[1].acc)[0];
  const wr=weakest(rowAgg,5),wt=weakest(typeAgg,5);
  const top=Q.filter(q=>(P[q.id]?.w||0)>0&&!mastered(q.id)).sort((a,b)=>P[b.id].w-P[a.id].w).slice(0,10);
  $('app').innerHTML=`<div class="qh"><button class="back" id="bk1">◀ もどる</button><span>弱点を見る</span><span></span></div>
  ${tot.a?`<div class="dsum">これまでに <b>${tot.a}</b> 回こたえて、正答率は <b>${accT(tot)}</b>。習得は <b>${tot.m}</b> / ${tot.n} 問です。${wr||wt?`<br>いまの弱点：${wr?`<b>${wr[0][1]}</b>（正答率 ${accT(wr[1])}）`:''}${wr&&wt?'、':''}${wt?`<b>${T[wt[0]].name}</b>（正答率 ${accT(wt[1])}）`:''}`:'<br>もう少し解くと、弱点が見えてきます。'}</div>`:'<div class="dsum">まだ記録がありません。10問解くと、ここに時代別・種類別の結果が出ます。</div>'}
  ${rowAgg.length?`<h2>${cfg.filterLabel?cfg.filterLabel.replace('でしぼる','別'):'区分別'}</h2><div class="dl">${rowAgg.map(([r,g])=>`<button class="dr" data-r="${r[0]}"><span class="dn">${r[1]}</span>${bar(g)}<span class="dv">習得 ${g.m}/${g.n}　正答率 ${accT(g)}</span></button>`).join('')}</div>`:''}
  <h2>問題の種類別</h2><div class="dl">${typeAgg.map(([t,g])=>`<button class="dr" data-t="${t}"><span class="dn">${T[t].ic}　${T[t].name}</span>${bar(g)}<span class="dv">習得 ${g.m}/${g.n}　正答率 ${accT(g)}</span></button>`).join('')}</div>
  ${rowAgg.length>1?`<h2>${rows.length>2?'時代':'区分'}×種類マップ</h2><div class="sub">色＝これまでの正答率。マスをタップすると、そこだけ出題します。</div>
  <div class="hm"><table><thead><tr><th></th>${typeAgg.map(([t])=>`<th title="${T[t].name}">${T[t].ic}</th>`).join('')}</tr></thead><tbody>${rowAgg.map(([r])=>`<tr><th>${r[1]}</th>${typeAgg.map(([t])=>{const g=agg(Q.filter(q=>q.f===r[0]&&q.t===t));return g.n?`<td><button class="c l${lv(g)}" data-c="${r[0]}|${t}" aria-label="${r[1]} ${T[t].name} 正答率 ${accT(g)}">${g.a?Math.round(g.acc*100):''}</button></td>`:'<td></td>'}).join('')}</tr>`).join('')}</tbody></table>
  <div class="lg2"><span class="c l0"></span>未挑戦<span class="c l1"></span>〜49%<span class="c l2"></span>50〜69%<span class="c l3"></span>70〜84%<span class="c l4"></span>85%〜</div></div>`:''}
  ${(()=>{const c={};Q.forEach(q=>{const t=P[q.id]?.tg;if(t)for(const k in t)c[k]=(c[k]||0)+t[k]});const tot=Object.values(c).reduce((a,b)=>a+b,0);return tot?`<h2>まちがえた理由</h2><div class="wtg">${TAGS.map(t=>`<span><b>${c[t[0]]||0}</b>${t[1]}</span>`).join('')}</div><p class="sub">${(c.u||0)>=Math.max(c.y||0,c.k||0,c.r||0)?'「うろ覚え」が多めです。苦手モードで繰り返すと定着します。':(c.k||0)>=Math.max(c.y||0,c.r||0)?'「用語の混同」が多めです。見分け・分類の問題を重点的に。':(c.y||0)>=(c.r||0)?'「年号・数字」が多めです。年表や並べ替えの問題を重点的に。':'「読みちがい」が多めです。選択肢を最後まで読んでから選びましょう。'}</p>`:''})()}
  <h2>苦手な問題（まちがえた回数が多い順）</h2>
  ${top.length?`<div class="dl">${top.map(q=>`<div class="wk"><span class="wc">${P[q.id].w}回</span>${txt(q.p).slice(0,46)}${txt(q.p).length>46?'…':''}</div>`).join('')}</div>`:'<p class="sub">いまは、苦手な問題はありません。</p>'}
  <div class="row2">${top.length?'<button class="big" id="dwk">苦手な問題に挑戦</button>':''}<button class="big ghost" id="dhm">ホーム</button></div>`;
  $('bk1').onclick=home;$('dhm').onclick=home;if($('dwk'))$('dwk').onclick=()=>{F='all';setLS(key+'-f',F);start('weak')};
  document.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{F=b.dataset.r;setLS(key+'-f',F);home()});
  document.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{F='all';setLS(key+'-f',F);start(b.dataset.t)});
  document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const [r,t]=b.dataset.c.split('|');F=r;setLS(key+'-f',F);start(t)});
  window.scrollTo(0,0);
 }
 function list(){
  $('app').innerHTML=`<div class="qh"><button class="back" id="bk1">◀ もどる</button><span>${cfg.listTitle||'一覧'}</span><span></span></div>
  <input id="sq" class="sq" placeholder="ことば・意味で検索">
  <div id="wl">${cfg.items.map(x=>`<div class="wi" data-t="${esc(x.t)}">${x.h}</div>`).join('')}</div>`;
  $('bk1').onclick=home;
  $('sq').oninput=e=>{const v=e.target.value.trim();document.querySelectorAll('.wi').forEach(x=>x.hidden=!!v&&!x.dataset.t.includes(v))};
  window.scrollTo(0,0);
 }
 function start(t){
  const pool=ofType(t);if(!pool.length)return;
  if(t==='weak'){const top=pool.slice(0,30);run={t,qs:shuf(top).slice(0,10),i:0,sc:0,miss:[]};show();return}
  const ng=shuf(pool.filter(q=>!mastered(q.id))),ok=shuf(pool.filter(q=>mastered(q.id)));
  run={t,qs:[...ng,...ok].slice(0,10),i:0,sc:0,miss:[]};show();
 }
 function show(){
  const q=run.qs[run.i];run.cur={q,opts:(cfg.build||defBuild)(q),done:false};
  $('app').innerHTML=`<div class="qh"><button class="back" id="bk1">◀ もどる</button><span>${run.i+1} / ${run.qs.length}</span><span class="tag">${T[q.t].name}</span></div>
  <div class="bar lg"><i style="width:${run.i/run.qs.length*100}%"></i></div>
  <div class="qbox">${q.ek?`<div class="eratag">${q.ek}</div>`:''}<div class="qtext">${q.p}</div>${q.pf?`<div class="figbox">${q.pf}</div>`:''}</div>
  <div id="steps"></div>
  <button class="big think" id="think">まず自分で答えを考えよう<small>考えたらタップして、選択肢を見る</small></button>
  <div class="opts" id="opts" hidden>${run.cur.opts.map((o,i)=>`<button class="opt" data-i="${i}">${o}</button>`).join('')}</div>
  <div id="fb" aria-live="polite"></div>`;
  $('think').onclick=()=>{$('think').hidden=true;$('opts').hidden=false;$('opts').scrollIntoView({block:'nearest',behavior:'smooth'})};
  if(cfg.steps&&cfg.stepsFor&&cfg.stepsFor(q))cfg.steps(q);
  $('bk1').onclick=()=>{if(confirm('ここまでの結果は保存されます。ホームに戻りますか？'))home()};
  document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>answer(+b.dataset.i));
  window.scrollTo(0,0);
 }
 let STK=0;
 function cheer(ok){
  if(ok){STK++;
   if(STK%10===0)FX.big('🏆 '+STK+'連続正解！！ 天才！');
   else if(STK%5===0)FX.big('🎊 '+STK+'連続正解！');
   else if(STK>=7)FX.pop('🔥 '+STK+'連続！止まらない！',4);
   else if(STK>=5)FX.pop('🌟 '+STK+'連続！すごい！',3);
   else if(STK>=3)FX.pop('✨ '+STK+'連続！いいね！',2);
   else FX.pop(['🎉 正解！','🎯 ばっちり！'][STK%2],1)
  }else{const lost=STK>=3;
   FX.oops(lost?'😢 '+STK+'連続でストップ… 次はいける！':['😣 残念…','💪 次はいける！','🔥 もっと頑張れ！','🌱 ここから伸びる！'][(run.i+String(run.cur.q.id).length)%4],lost);STK=0}
 }
 function answer(i){
  const c=run.cur;if(c.done)return;c.done=true;const q=c.q,ok=c.opts[i]===q.a;cheer(ok);
  const p=P[q.id]||{s:0,n:0,w:0};p.n++;if(ok){p.s++;p.last='ok';run.sc++}else{p.s=0;p.w++;p.last='ng';run.miss.push(q)}P[q.id]=p;saveP();sync();
  document.querySelectorAll('.opt').forEach((b,j)=>{b.disabled=true;if(c.opts[j]===q.a)b.classList.add('ok');else if(j===i)b.classList.add('ng')});
  const ch=c.opts[i],ex=q.x&&q.x[ch];
  const cmp=ok?'':`<div class="cmp"><div class="you"><small>あなたの答え</small><b>${ch}</b>${ex?`<span>${ex}</span>`:''}</div><div class="ans"><small>正解</small><b>${q.a}</b></div></div>`;
  $('fb').innerHTML=`<div class="fb ${ok?'ok':'ng'}"><b>${ok?'○ 正解！':'× 残念'}</b>${cmp}<div>${q.why}</div>${q.fig?`<div class="figbox">${q.fig}</div>`:''}${ok?'':`<div class="wtag" id="wtag"><small>どうしてまちがえた？（1タップで記録）</small><div>${TAGS.map(t=>`<button data-tg="${t[0]}">${t[1]}</button>`).join('')}</div></div>`}<div class="wlk"><button class="btn rp" id="rp">この問題の誤りを報告</button></div>${q.t==='world'&&cfg.link?`<div class="wlk"><a class="btn" href="${cfg.link.byQ&&q.f&&q.f!=='mix'?cfg.link.href+'#'+q.f:cfg.link.href}">日本史と世界史の対応表で、この時期をくらべる ▶</a></div>`:''}</div>
  <button class="big" id="nx">${run.i+1<run.qs.length?'次の問題へ':'結果を見る'}</button>`;
  $('rp').onclick=async()=>{const r=await reportQ(q.id.includes(':')?q.id:cfg.app+':'+q.id,q);if(r)$('rp').textContent=r==='copied'?'コピーしました。先生に送ってください':'報告を送る画面を開きました';};
  document.querySelectorAll('#wtag button').forEach(b=>b.onclick=()=>{const p=P[q.id];p.tg=p.tg||{};p.tg[b.dataset.tg]=(p.tg[b.dataset.tg]||0)+1;p.lt=b.dataset.tg;saveP();document.querySelectorAll('#wtag button').forEach(x=>{x.disabled=true;x.classList.toggle('on',x===b)});$('wtag').querySelector('small').textContent='記録しました。苦手な問題の優先度に反映されます'});
  $('nx').onclick=()=>{run.i++;run.i<run.qs.length?show():result()};
  $('nx').scrollIntoView({block:'nearest',behavior:'smooth'});
 }
 /* キーボード：1〜4＝選択肢、Enter／スペース＝考えた→次へ */
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||!run||!run.cur)return;const t=e.target;if(t&&/INPUT|TEXTAREA|SELECT|BUTTON/.test(t.tagName))return;
  const th=$('think'),nx=$('nx');
  if(/^[1-4]$/.test(e.key)){const b=document.querySelectorAll('.opt')[+e.key-1];if(!b||run.cur.done)return;if(th&&!th.hidden)th.click();if(!b.disabled)b.click();e.preventDefault()}
  else if(e.key==='Enter'||e.key===' '){if(nx){nx.click();e.preventDefault()}else if(th&&!th.hidden){th.click();e.preventDefault()}}
 });
 function result(){
  const n=run.qs.length,s=run.sc,w=ofType('wrong').length;
  $('app').innerHTML=`<h1 class="rt">結果　${s} / ${n}</h1>
  <div class="bar lg"><i style="width:${s/n*100}%"></i></div>
  <p class="sub">${s===n?'全問正解！すばらしい。':s>=n*.7?'よくできました。まちがえた問題をもう一度。':'まずは解説を読んで、もう一度挑戦しましょう。'}</p>
  ${run.miss.length?`<h2>まちがえた問題</h2>${run.miss.map(q=>`<div class="miss"><div class="qtext">${q.p}</div><div class="fb ng"><div>正解：<b>${q.a}</b><br>${q.why}</div></div></div>`).join('')}`:''}
  <p class="sub" id="pend">${w?`復習待ち：あと${w}問`:'復習待ち：なし'}</p>
  <div class="row2">${run.t==='wrong'&&!w?'':`<button class="big" id="again">${run.t==='wrong'?'もう一度（次の復習へ）':run.t==='weak'?'次の苦手10問':'もう10問'}</button>`}${run.miss.length?'<button class="big ghost" id="redo">まちがえた問題をやり直す</button>':''}<button class="big ghost" id="hm">ホーム</button></div>`;
  if($('again'))$('again').onclick=()=>start(run.t);$('hm').onclick=home;
  if(s===n&&n>=5)setTimeout(()=>FX.big('🎊 全問正解！おめでとう！'),250);
  if($('redo'))$('redo').onclick=()=>{const m=run.miss,t=run.t;run={t,qs:shuf(m),i:0,sc:0,miss:[]};show()};
  window.scrollTo(0,0);
 }
 /* 記録の書き出し／読み込み／リセット */
 function backup(){
  const b64e=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o))));
  const b64d=t=>JSON.parse(decodeURIComponent(escape(atob(t.replace(/\s+/g,'')))));
  let mode='';
  const open=m=>{mode=m;$('bk').hidden=false;$('bkm').textContent='';
   if(m==='exp'){$('bkh').textContent='この文字列を全部コピーして、メモなどに保存してください。';$('bkt').value=b64e({app:tag,v:1,p:P});$('bkt').readOnly=true;$('bkok').textContent='コピーする'}
   else{$('bkh').textContent='書き出した文字列を貼り付けて「読み込む」を押してください。';$('bkt').value='';$('bkt').readOnly=false;$('bkok').textContent='読み込む'}};
  $('exp').onclick=()=>open('exp');$('imp').onclick=()=>open('imp');$('bkx').onclick=()=>{$('bk').hidden=true};
  $('rst').onclick=()=>{if(confirm(cfg.resetMsg||'学習記録をすべて消します。よろしいですか？')){P={};saveP();home()}};
  $('bkok').onclick=async()=>{
   if(mode==='exp'){try{await navigator.clipboard.writeText($('bkt').value);$('bkm').textContent='コピーしました'}catch(e){$('bkt').select();$('bkm').textContent='選択しました。コピーしてください'}return}
   let o;try{o=b64d($('bkt').value);if(o.app!==tag||!o.p)throw 0}catch(e){$('bkm').textContent='読み込めません。文字列を確認してください。';return}
   let n=0;for(const id of Object.keys(o.p)){const a=P[id],b=o.p[id];if(!a||(b.s||0)>(a.s||0)){P[id]=b;n++}}saveP();
   $('bkm').textContent=n?`${n}問分の記録を読み込みました`:'新しく追加する記録はありませんでした';setTimeout(home,900)};
 }
 Drill.cur=()=>run&&run.cur; // 動作確認用
 home();
}
