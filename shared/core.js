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

/* cfg: {key, app, title, sub, rule?, src, T, MODES, Q, build?, stepsFor?, steps?, items?, listLabel?, listTitle?} */
function Drill(cfg){
 const {key,T,MODES,Q}=cfg,tag=(cfg.prefix||'kobun')+'-'+cfg.app;
 let P=LS(key,{}),run=null,F=LS(key+'-f','all');
 const inF=q=>F==='all'||q.f===F||q.f==='*';
 const mastered=id=>(P[id]?.s||0)>=2;
 const pct=(m,n)=>n?m/n*100:0;
 const stat=ids=>({n:ids.length,m:ids.filter(mastered).length});
 const ofType=t=>Q.filter(q=>inF(q)&&(t==='all'?true:t==='wrong'?(P[q.id]?.last==='ng'):q.t===t));
 const esc=s=>String(s).replace(/"/g,'&quot;');
 /* ハブ画面の進捗表示用に、習得数を保存 */
 const sync=()=>{const s=stat(Q.map(q=>q.id));setLS((cfg.prefix||'kobun')+'-hub-'+cfg.app,{m:s.m,n:s.n})};
 const defBuild=q=>q.fixed&&q.o?q.o.slice():shuf([q.a,...q.d.slice(0,3)]);

 function home(){
  const all=stat(Q.filter(inF).map(q=>q.id)),wr=ofType('wrong').length;sync();
  $('app').innerHTML=`
  <a class="hubback" href="../">◀ ${cfg.hubName||'ドリル一覧'}</a>
  <header class="top"><div><h1>${cfg.title}</h1><div class="sub">${cfg.sub}</div></div>
  <div class="total"><b>${all.m}</b> / ${all.n} 問 習得<div class="bar"><i style="width:${pct(all.m,all.n)}%"></i></div></div></header>
  ${cfg.rule?`<div class="rule">${cfg.rule}</div>`:''}
  ${cfg.filters?`<h2>${cfg.filterLabel||'地域でしぼる'}</h2><div class="chips">${cfg.filters.map(f=>`<button class="chip${F===f[0]?' on':''}" data-f="${f[0]}">${f[1]}</button>`).join('')}</div>`:''}
  <div class="row2"><button class="big" data-go="all">ぜんぶ混ぜて10問</button><button class="big ghost" data-go="wrong" ${wr?'':'disabled'}>${wr?`復習する<small>まちがえた問題 あと${wr}問（最大10問）</small>`:`復習する<small>復習する問題はありません</small>`}</button></div>
  <h2>種類をえらぶ</h2><div class="grid">${MODES.map((t,i)=>{const s=stat(ofType(t).map(q=>q.id));
   return `<button class="card" data-go="${t}" ${s.n?'':'disabled'}><span class="ic">${T[t].ic}</span><span class="tx"><b>${i+1}　${T[t].name}</b><small>${T[t].desc}</small>
   <span class="n">${s.m} / ${s.n} 習得</span><span class="bar"><i style="width:${pct(s.m,s.n)}%"></i></span></span></button>`}).join('')}</div>
  ${cfg.items?`<div class="row2"><button class="big ghost" id="lst">${cfg.listLabel}</button></div>`:''}
  <div class="tools"><button class="btn" id="exp">記録を書き出す</button><button class="btn" id="imp">記録を読み込む</button><button class="btn" id="rst">記録をリセット</button></div>
  <div id="bk" hidden><div id="bkh" class="sub"></div><textarea id="bkt" rows="4"></textarea><div class="tools"><button class="btn" id="bkok"></button><button class="btn" id="bkx">閉じる</button><span id="bkm"></span></div></div>
  <p class="foot">${cfg.src}<br>まちがえた問題は自動で記録され、正解すると記録から消えます。記録はこの端末のブラウザに保存されます。2回続けて正解すると「習得」になります。</p>`;
  document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>start(b.dataset.go));
  document.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{F=b.dataset.f;setLS(key+'-f',F);home()});
  if(cfg.items)$('lst').onclick=list;
  backup();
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
  const ng=shuf(pool.filter(q=>!mastered(q.id))),ok=shuf(pool.filter(q=>mastered(q.id)));
  run={t,qs:[...ng,...ok].slice(0,10),i:0,sc:0,miss:[]};show();
 }
 function show(){
  const q=run.qs[run.i];run.cur={q,opts:(cfg.build||defBuild)(q),done:false};
  $('app').innerHTML=`<div class="qh"><button class="back" id="bk1">◀ もどる</button><span>${run.i+1} / ${run.qs.length}</span><span class="tag">${T[q.t].name}</span></div>
  <div class="bar lg"><i style="width:${run.i/run.qs.length*100}%"></i></div>
  <div class="qbox"><div class="qtext">${q.p}</div>${q.pf?`<div class="figbox">${q.pf}</div>`:''}</div>
  <div id="steps"></div>
  <button class="big think" id="think">まず自分で答えを考えよう<small>考えたらタップして、選択肢を見る</small></button>
  <div class="opts" id="opts" hidden>${run.cur.opts.map((o,i)=>`<button class="opt" data-i="${i}">${o}</button>`).join('')}</div>
  <div id="fb"></div>`;
  $('think').onclick=()=>{$('think').hidden=true;$('opts').hidden=false;$('opts').scrollIntoView({block:'nearest',behavior:'smooth'})};
  if(cfg.steps&&cfg.stepsFor&&cfg.stepsFor(q))cfg.steps(q);
  $('bk1').onclick=()=>{if(confirm('ここまでの結果は保存されます。ホームに戻りますか？'))home()};
  document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>answer(+b.dataset.i));
  window.scrollTo(0,0);
 }
 function answer(i){
  const c=run.cur;if(c.done)return;c.done=true;const q=c.q,ok=c.opts[i]===q.a;
  const p=P[q.id]||{s:0,n:0,w:0};p.n++;if(ok){p.s++;p.last='ok';run.sc++}else{p.s=0;p.w++;p.last='ng';run.miss.push(q)}P[q.id]=p;setLS(key,P);sync();
  document.querySelectorAll('.opt').forEach((b,j)=>{b.disabled=true;if(c.opts[j]===q.a)b.classList.add('ok');else if(j===i)b.classList.add('ng')});
  const ch=c.opts[i],ex=q.x&&q.x[ch];
  const cmp=ok?'':`<div class="cmp"><div class="you"><small>あなたの答え</small><b>${ch}</b>${ex?`<span>${ex}</span>`:''}</div><div class="ans"><small>正解</small><b>${q.a}</b></div></div>`;
  $('fb').innerHTML=`<div class="fb ${ok?'ok':'ng'}"><b>${ok?'○ 正解！':'× 残念'}</b>${cmp}<div>${q.why}</div>${q.fig?`<div class="figbox">${q.fig}</div>`:''}</div>
  <button class="big" id="nx">${run.i+1<run.qs.length?'次の問題へ':'結果を見る'}</button>`;
  $('nx').onclick=()=>{run.i++;run.i<run.qs.length?show():result()};
  $('nx').scrollIntoView({block:'nearest',behavior:'smooth'});
 }
 function result(){
  const n=run.qs.length,s=run.sc,w=ofType('wrong').length;
  $('app').innerHTML=`<h1 class="rt">結果　${s} / ${n}</h1>
  <div class="bar lg"><i style="width:${s/n*100}%"></i></div>
  <p class="sub">${s===n?'全問正解！すばらしい。':s>=n*.7?'よくできました。まちがえた問題をもう一度。':'まずは解説を読んで、もう一度挑戦しましょう。'}</p>
  ${run.miss.length?`<h2>まちがえた問題</h2>${run.miss.map(q=>`<div class="miss"><div class="qtext">${q.p}</div><div class="fb ng"><div>正解：<b>${q.a}</b><br>${q.why}</div></div></div>`).join('')}`:''}
  <p class="sub" id="pend">${w?`復習待ち：あと${w}問`:'復習待ち：なし'}</p>
  <div class="row2">${run.t==='wrong'&&!w?'':`<button class="big" id="again">${run.t==='wrong'?'もう一度（次の復習へ）':'もう10問'}</button>`}${run.miss.length?'<button class="big ghost" id="redo">まちがえた問題をやり直す</button>':''}<button class="big ghost" id="hm">ホーム</button></div>`;
  if($('again'))$('again').onclick=()=>start(run.t);$('hm').onclick=home;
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
  $('rst').onclick=()=>{if(confirm('学習記録をすべて消します。よろしいですか？')){P={};setLS(key,P);home()}};
  $('bkok').onclick=async()=>{
   if(mode==='exp'){try{await navigator.clipboard.writeText($('bkt').value);$('bkm').textContent='コピーしました'}catch(e){$('bkt').select();$('bkm').textContent='選択しました。コピーしてください'}return}
   let o;try{o=b64d($('bkt').value);if(o.app!==tag||!o.p)throw 0}catch(e){$('bkm').textContent='読み込めません。文字列を確認してください。';return}
   let n=0;for(const id of Object.keys(o.p)){const a=P[id],b=o.p[id];if(!a||(b.s||0)>(a.s||0)){P[id]=b;n++}}setLS(key,P);
   $('bkm').textContent=n?`${n}問分の記録を読み込みました`:'新しく追加する記録はありませんでした';setTimeout(home,900)};
 }
 Drill.cur=()=>run&&run.cur; // 動作確認用
 home();
}
