/* 共通テスト形式の模擬テスト：時間制限つき・解説は終了後・見直し印つき。
   結果は各時代のドリルの学習記録にも反映（まちがえた問題は「復習」に出る）。 */
(async()=>{
const app=$('app');
app.innerHTML='<p class="sub" style="margin:40px 0;text-align:center">問題を準備しています…</p>';
let A;try{A=await loadAll('../')}catch(e){app.innerHTML='<p class="sub" style="margin:40px 0">読み込めませんでした。通信できる場所で、いちど開いてください。<br><small>くわしい原因：'+String(e&&e.message||e).replace(/</g,'&lt;')+'</small></p>';return}
const {Q,T,ERAS,loadP,saveP}=A;
const EN=Object.fromEntries([...ERAS.map(x=>[x[0],x[1]]),['mix','通史']]);
const QB=Object.fromEntries(Q.map(q=>[q.id,q]));
const SH={era:'時代あて',tema:'テーマ史',rel:'新旧くらべ',term:'用語',who:'説明→用語',order:'縦の流れ',yoko:'横のつながり',world:'世界とつなぐ',cause:'原因と結果',diff:'見分け',shiryo:'史料',jiki:'時期あて',bunka:'文化',fig:'図で整理'};
const RUN='nihonshi-mock-run',HIST='nihonshi-mock-hist',SET='nihonshi-mock-set';
/* 共通テストらしく、史料・時期・並べ替え・文化・図を多めに */
const WT={shiryo:3,jiki:3,order:3,tema:3,era:2,yoko:2,world:2,cause:2,bunka:2,fig:2,ctsrc:4,ctab:3,ctfig:4,cttalk:3,diff:1,rel:1,term:1,who:0};
let st=LS(SET,{range:'all',n:30}),R=LS(RUN,null),tmr=null;
const fmt=s=>{s=Math.max(0,Math.round(s));return String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
const strip=h=>String(h).replace(/<[^>]+>/g,'').replace(/\s+/g,' ');
const bar=p=>`<span class="bar"><i style="width:${p}%"></i></span>`;
const saveR=()=>setLS(RUN,R);

function pick(range,n){
 const pool=Q.filter(q=>range==='all'?true:q.f===range);
 const by={};pool.forEach(q=>(by[q.t]=by[q.t]||[]).push(q));
 const types=Object.keys(by).filter(t=>(WT[t]??1)>0);
 const tw=types.reduce((a,t)=>a+WT[t],0);
 const quo=types.map(t=>({t,q:WT[t]/tw*n}));quo.forEach(o=>{o.k=Math.floor(o.q);o.r=o.q-o.k});
 let left=n-quo.reduce((a,o)=>a+o.k,0);quo.sort((a,b)=>b.r-a.r).slice(0,left).forEach(o=>o.k++);
 const out=[],cnt={};
 shuf(quo).forEach(o=>{
  const g={};shuf(by[o.t]).forEach(q=>(g[q.f]=g[q.f]||[]).push(q));
  for(let got=0;got<o.k;got++){
   const cand=Object.keys(g).filter(k=>g[k].length);if(!cand.length)break;
   /* これまでに選んだ数がいちばん少ない時代から取る（時代がかたよらないように） */
   const m=Math.min(...cand.map(k=>cnt[k]||0)),ks=shuf(cand.filter(k=>(cnt[k]||0)===m)),k=ks[0];
   out.push(g[k].shift());if(k!=='mix')cnt[k]=(cnt[k]||0)+1;
  }
 });
 /* 足りない分は、ほかの問題からおぎなう */
 if(out.length<n){const ids=new Set(out.map(q=>q.id));shuf(pool.filter(q=>!ids.has(q.id)&&(WT[q.t]??1)>0)).slice(0,n-out.length).forEach(q=>out.push(q))}
 return shuf(out).slice(0,n);
}
const build=q=>q.fixed&&q.o?q.o.slice():shuf([q.a,...q.d.slice(0,3)]);

function home(){
 clearInterval(tmr);const H=LS(HIST,[]);
 const n=st.n;
 app.innerHTML=`<a class="hubback" href="../">◀ 日本史ドリル一覧</a>
 <header class="top"><div><h1>共通テスト形式 模擬テスト</h1><div class="sub">時間をはかって、まとめて解く。解説は終わってから</div></div></header>
 ${R?`<div class="resume"><b>途中のテストがあります</b>（${R.items.length}問・${R.items.filter(x=>x.ans!=null).length}問こたえ済み）<div class="mk-act"><button class="big" id="rs">つづきから</button><button class="big ghost" id="rd">やめる</button></div></div>`:''}
 <div class="rule">本番のつもりで、<b>1問1分</b>の制限時間で解きます。選んだ答えは、提出するまで何度でも変えられます。見直したい問題には<b>▲印</b>をつけられます。問題は、史料・年表・並べ替え・文化・図などを多めに、時代がかたよらないように出します。</div>
 <h2>範囲</h2><div class="seg" id="sr">${[['all','全時代']].concat(ERAS.map(x=>[x[0],x[1]])).map(x=>`<button data-r="${x[0]}" class="${st.range===x[0]?'on':''}">${x[1]}</button>`).join('')}</div>
 <h2>問題数と時間</h2><div class="seg" id="sn">${[20,30,40].map(k=>`<button data-n="${k}" class="${n===k?'on':''}">${k}問<small>${k}分</small></button>`).join('')}</div>
 <div class="row2"><button class="big" id="go">テストを始める（${n}問・${n}分）</button></div>
 <h2>これまでの結果</h2>
 ${H.length?H.slice(0,10).map(h=>`<div class="hrow"><span>${h.d}</span>${bar(h.p)}<b>${h.p}点</b></div><div class="sub" style="margin:-4px 0 6px 0;font-size:11px">${EN[h.r]||'全時代'}｜${h.c}/${h.n}問正解｜${fmt(h.s)}${h.u?`｜未回答${h.u}`:''}</div>`).join(''):'<p class="sub">まだ結果がありません。</p>'}
 <p class="foot">結果は、各時代のドリルの学習記録にも反映されます。まちがえた問題は、各ドリルの「復習」に出ます。</p>`;
 document.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{st.range=b.dataset.r;setLS(SET,st);home()});
 document.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{st.n=+b.dataset.n;setLS(SET,st);home()});
 $('go').onclick=()=>start();
 if(R){$('rs').onclick=()=>quiz();$('rd').onclick=()=>{if(confirm('途中のテストを破棄します。よろしいですか？')){R=null;try{localStorage.removeItem(RUN)}catch(e){}home()}}}
}
function start(){
 const qs=pick(st.range,st.n);
 if(qs.length<5){alert('この範囲では、問題が足りません。');return}
 R={start:Date.now(),limit:qs.length*60,range:st.range,i:0,items:qs.map(q=>({id:q.id,opts:build(q),ans:null,flag:false}))};
 saveR();quiz();
}
function quiz(){
 clearInterval(tmr);
 const left=()=>R.limit-(Date.now()-R.start)/1000;
 if(left()<=0){finish(true);return}
 const it=R.items[R.i],q=QB[it.id],N=R.items.length;
 app.innerHTML=`<div class="mk-top"><button class="back" id="ex">◀ 中断</button><span class="tm" id="tm">${fmt(left())}</span><span>${R.i+1} / ${N}</span></div>
 <div class="nav">${R.items.map((x,i)=>`<button data-j="${i}" class="${x.ans!=null?'done':''}${i===R.i?' cur':''}${x.flag?' fl':''}">${i+1}</button>`).join('')}</div>
 <div class="qbox"><div class="qtext">${q.p}</div>${q.pf?`<div class="figbox">${q.pf}</div>`:''}</div>
 <div class="opts">${it.opts.map((o,i)=>`<button class="opt${it.ans===i?' sel':''}" data-i="${i}">${o}</button>`).join('')}</div>
 <button class="btn flg${it.flag?' on':''}" id="fg">${it.flag?'▲ 見直し印をはずす':'▲ 見直し印をつける'}</button>
 <div class="mk-act"><button class="big ghost" id="pv" ${R.i?'':'disabled'}>◀ 前へ</button>${R.i<N-1?'<button class="big" id="nx">次へ ▶</button>':'<button class="big" id="sb">提出する</button>'}</div>
 <div class="row2"><button class="big ghost" id="sb2">提出する</button></div>`;
 const tm=$('tm'),tick=()=>{const l=left();tm.textContent=fmt(l);tm.classList.toggle('low',l<300);if(l<=0){clearInterval(tmr);finish(true)}};
 tmr=setInterval(tick,1000);tick();
 document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{it.ans=+b.dataset.i;saveR();quiz()});
 document.querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>{R.i=+b.dataset.j;saveR();quiz()});
 $('fg').onclick=()=>{it.flag=!it.flag;saveR();quiz()};
 if($('pv'))$('pv').onclick=()=>{R.i--;saveR();quiz()};
 if($('nx'))$('nx').onclick=()=>{R.i++;saveR();quiz()};
 const sub=()=>{const u=R.items.filter(x=>x.ans==null).length,f=R.items.filter(x=>x.flag).length;if(confirm(`提出します。${u?`まだ答えていない問題が${u}問あります。`:''}${f?`見直し印が${f}問に付いています。`:''}よろしいですか？`))finish(false)};
 if($('sb'))$('sb').onclick=sub;$('sb2').onclick=sub;
 $('ex').onclick=()=>{if(confirm('いったん中断します。時間は進みつづけます。ホームに戻りますか？'))home()};
 window.scrollTo(0,0);
}
function finish(timeup){
 clearInterval(tmr);
 const used=Math.min(R.limit,Math.round((Date.now()-R.start)/1000)),P=loadP(),N=R.items.length;
 let c=0,u=0;const by={f:{},t:{}},wrong=[];
 R.items.forEach((x,i)=>{const q=QB[x.id],ok=x.ans!=null&&x.opts[x.ans]===q.a;
  ['f','t'].forEach(k=>{const g=by[k][q[k]]=by[k][q[k]]||{n:0,c:0};g.n++;if(ok)g.c++});
  if(x.ans==null)u++;else{const p=P[q.id]||{s:0,n:0,w:0};p.n++;if(ok){p.s++;p.last='ok'}else{p.s=0;p.w++;p.last='ng'}P[q.id]=p}
  if(ok)c++;else wrong.push([i,x,q])});
 saveP(P);
 const pt=Math.round(c/N*100),d=new Date(),ds=`${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
 const H=LS(HIST,[]);H.unshift({d:ds,r:R.range,n:N,c,u,s:used,p:pt});setLS(HIST,H.slice(0,30));
 const items=R.items,rg=R.range;R=null;try{localStorage.removeItem(RUN)}catch(e){}
 const brk=(o,name)=>Object.entries(o).sort((a,b)=>a[1].c/a[1].n-b[1].c/b[1].n).map(([k,g])=>`<div class="hrow"><span>${name(k)}</span>${bar(g.c/g.n*100)}<b>${g.c}/${g.n}</b></div>`).join('');
 app.innerHTML=`<h1 class="rt">結果</h1>
 <div class="score"><b>${pt}</b>点<small>${c} / ${N} 問正解｜用時 ${fmt(used)}／${fmt(N*60)}${timeup?'（時間切れで自動提出）':''}${u?`｜未回答 ${u}問`:''}</small></div>
 <p class="sub">${pt>=80?'よくできました。まちがえた問題の解説を読んで、仕上げましょう。':pt>=60?'あと一歩です。まちがえた問題を確認しましょう。':'まずは解説を読み、各時代のドリルで基礎をかためましょう。'}</p>
 ${rg==='all'?`<h2>時代別（正答の少ない順）</h2>${brk(by.f,k=>EN[k]||k)}`:''}
 <h2>問題の種類別（正答の少ない順）</h2>${brk(by.t,k=>SH[k]||T[k].name)}
 <h2>まちがえた問題・未回答（${wrong.length}問）</h2>
 ${wrong.length?wrong.map(([i,x,q])=>`<div class="mkrv"><div><span class="no">問${i+1}</span>　${EN[q.f]||''}｜${T[q.t].name}</div><div class="qtext">${q.p}</div>
 <div class="yo"><b>あなたの答え</b>${x.ans==null?'（未回答）':x.opts[x.ans]}${x.ans!=null&&q.x&&q.x[x.opts[x.ans]]?`<br><span class="sub">${q.x[x.opts[x.ans]]}</span>`:''}</div><div class="yo"><b>正解</b>${q.a}</div>
 <div class="fb ng"><div>${q.why}</div>${q.fig?`<div class="figbox">${q.fig}</div>`:''}</div><div class="wlk"><button class="btn" data-rp="${q.id}">この問題の誤りを報告</button></div></div>`).join(''):'<p class="sub">全問正解です！</p>'}
 <div class="row2"><button class="big" id="again">もう一度（同じ設定）</button>${wrong.length?'<a class="big ghost lk" href="../mix/" style="text-align:center;text-decoration:none">総合ドリルで復習する</a>':''}<button class="big ghost" id="hm">ホーム</button></div>`;
 document.querySelectorAll('[data-rp]').forEach(b=>b.onclick=async()=>{const r=await reportQ(b.dataset.rp,QB[b.dataset.rp]);if(r)b.textContent=r==='copied'?'コピーしました。先生に送ってください':'報告を送る画面を開きました'});
 $('again').onclick=start;$('hm').onclick=home;window.scrollTo(0,0);
}
if(R&&R.items.some(x=>!QB[x.id]))R=null;
home();
})();
