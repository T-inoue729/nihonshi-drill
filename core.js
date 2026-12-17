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
  <div class="tools"><button class="btn" id="exp">記録を書き出す</button><button class="btn" id="imp">記録を読み込む</button><button class="btn" id="rst">記録をリセット</button></div>
  <div id="bk" hidden><div id="bkh" class="sub"></div><textarea id="bkt" rows="4"></textarea><div class="tools"><button class="btn" id="bkok"></button><button class="btn" id="bkx">閉じる</button><span id="bkm"></span></div></div>
  <p class="foot">${cfg.src}<br>まちがえた問題は自動で記録され、正解すると記録から消えます。記録はこの端末のブラウザに保存されます。2回続けて正解すると「習得」になります。</p>`;
  document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>start(b.dataset.go));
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
 function answer(i){
  const c=run.cur;if(c.done)return;c.done=true;const q=c.q,ok=c.opts[i]===q.a;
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
