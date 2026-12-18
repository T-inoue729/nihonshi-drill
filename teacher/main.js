/* 先生用：全問題の一覧・確認済み／要修正の印・CSV書き出し・生徒の誤り報告の取り込み。
   印とメモは、このブラウザに保存されます（生徒には見えません）。 */
(async()=>{
const app=$('app');
app.innerHTML='<p class="sub" style="margin:40px 0;text-align:center">問題を準備しています…</p>';
let A;try{A=await loadAll('../')}catch(e){app.innerHTML='<p class="sub" style="margin:40px 0">読み込めませんでした。通信できる場所で、いちど開いてください。<br><small>くわしい原因：'+String(e&&e.message||e).replace(/</g,'&lt;')+'</small></p>';return}
const {Q,T,ERAS}=A;
const EN=Object.fromEntries([...ERAS.map(x=>[x[0],x[1]]),['mix','通史']]);
const KEY='nihonshi-teacher-v1',PER=12;
const SRC={term:'TERMS',who:'TERMS',order:'EV',yoko:'SLOTS',world:'WSLOTS',cause:'CA / CAX',diff:'DIFF',shiryo:'SRC',jiki:'EV / PER',bunka:'BUNKA',era:'EV（各時代のdata.js）',tema:'mix/themes.js',rel:'mix/themes.js'};
const where=q=>{if(q.ct)return 'ctdata/'+q.f+'.js の '+(q.id.split(':').pop());const f=q.f==='mix'?'':q.f+'/data.js の ';if(q.t==='fig')return f+(q.id.split(':').pop().startsWith('f')?'FLOW':'SLOTS');return (q.t==='tema'||q.t==='rel')?'mix/themes.js':f+(SRC[q.t]||'')};
let S=LS(KEY,{}),flt={era:'all',t:'all',st:'all',q:''},pg=0;
const save=()=>setLS(KEY,S);
const st=h=>String(h).replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const status=id=>S[id]?.s||'';
const rows=()=>Q.filter(q=>{
 if(flt.era!=='all'&&q.f!==flt.era)return false;if(flt.t!=='all'&&q.t!==flt.t)return false;
 const s=S[q.id]||{};
 if(flt.st==='none'&&(s.s||s.r))return false;if(flt.st==='ok'&&s.s!=='ok')return false;if(flt.st==='fix'&&s.s!=='fix')return false;if(flt.st==='rp'&&!s.r)return false;
 if(flt.q){const h=st(q.p+q.a+q.why+(q.d||[]).join(''));if(!h.includes(flt.q))return false}
 return true});
function draw(){
 const R=rows(),tot=Q.length,ok=Q.filter(q=>S[q.id]?.s==='ok').length,fx=Q.filter(q=>S[q.id]?.s==='fix').length,rp=Q.filter(q=>S[q.id]?.r).length;
 const maxp=Math.max(0,Math.ceil(R.length/PER)-1);pg=Math.min(pg,maxp);
 app.innerHTML=`<a class="hubback" href="../">◀ 日本史ドリル一覧</a>
 <header class="top"><div><h1>先生用　問題の確認</h1><div class="sub">全${tot}問を、公開前に確認するためのページです（生徒用ではありません）</div></div></header>
 <div class="stat"><div><b>${tot}</b>全問題</div><div><b>${ok}</b>確認済み</div><div><b>${fx}</b>要修正</div><div><b>${rp}</b>生徒の報告</div><div><b>${tot-ok-fx}</b>未確認</div></div>
 <div class="tools2"><button class="btn" id="ca">すべてをCSVで書き出す</button><button class="btn" id="cf">要修正だけCSVで書き出す</button><button class="btn" id="ri">生徒の報告を取り込む</button><button class="btn" id="rst">印を消す</button></div>
 <div id="rbox" hidden><div class="sub">生徒から届いた報告の文章（【日本史ドリル 誤り報告】〜）を、まとめて貼り付けてください。</div><textarea id="rt"></textarea><div class="tools2"><button class="btn" id="rok">取り込む</button><span id="rm" class="sub"></span></div></div>
 <div class="flt"><div class="seg" id="fe">${[['all','全時代'],...Object.entries(EN)].map(([k,v])=>`<button data-e="${k}" class="${flt.era===k?'on':''}">${v}</button>`).join('')}</div>
 <select id="ft"><option value="all">問題の種類：すべて</option>${Object.keys(T).filter(k=>Q.some(q=>q.t===k)).map(k=>`<option value="${k}" ${flt.t===k?'selected':''}>${T[k].name}</option>`).join('')}</select>
 <select id="fs">${[['all','状態：すべて'],['none','未確認'],['ok','確認済み'],['fix','要修正'],['rp','生徒の報告あり']].map(([k,v])=>`<option value="${k}" ${flt.st===k?'selected':''}>${v}</option>`).join('')}</select>
 <input id="fq" placeholder="ことばで検索（問題・正解・解説）" value="${esc(flt.q)}"></div>
 <div class="sub">${R.length}問が見つかりました（${R.length?pg*PER+1:0}〜${Math.min(R.length,(pg+1)*PER)}件を表示）</div>
 ${R.slice(pg*PER,(pg+1)*PER).map(q=>{const s=S[q.id]||{};return `<div class="it${s.s?' '+s.s:''}${s.r?' rp':''}" data-id="${esc(q.id)}"><div class="m">${esc(q.id)}｜${EN[q.f]||''}｜${T[q.t].name}${s.r?'｜<b style="color:#b3261e">生徒の報告あり</b>':''}</div>
 <div class="q">${q.p}${q.pf?'<div class="sub">（図あり：画面で確認）</div>':''}</div><div class="a">正解：<b>${q.a}</b></div><div class="d">誤答の例：${(q.d||[]).slice(0,3).map(esc).join(' ／ ')||'—'}</div>
 <div class="w">${q.why}</div><div class="fx">直す場所：${esc(where(q))}</div>
 <div class="ac"><button class="ok${s.s==='ok'?' on':''}" data-a="ok">✔ 確認済み</button><button class="fix${s.s==='fix'?' on':''}" data-a="fix">⚠ 要修正</button></div>
 <input class="memo" placeholder="メモ（どこをどう直すか）" value="${esc(s.m||'')}" ${s.s==='fix'||s.m?'':'hidden'}>${s.rn?`<div class="d">生徒のコメント：${esc(s.rn)}</div>`:''}</div>`}).join('')}
 <div class="pgn"><button class="btn" id="pv" ${pg?'':'disabled'}>◀ 前へ</button><span>${pg+1} / ${maxp+1}</span><button class="btn" id="nx" ${pg<maxp?'':'disabled'}>次へ ▶</button></div>
 <p class="foot">印とメモは、このブラウザにだけ保存されます。別の端末で使うときは、CSVで書き出してください。問題のIDは、data.js の並びを変えるとずれることがあります。</p>`;
 document.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{flt.era=b.dataset.e;pg=0;draw()});
 $('ft').onchange=e=>{flt.t=e.target.value;pg=0;draw()};$('fs').onchange=e=>{flt.st=e.target.value;pg=0;draw()};
 $('fq').onchange=e=>{flt.q=e.target.value.trim();pg=0;draw()};
 $('pv').onclick=()=>{pg--;draw();window.scrollTo(0,0)};$('nx').onclick=()=>{pg++;draw();window.scrollTo(0,0)};
 document.querySelectorAll('.it').forEach(el=>{const id=el.dataset.id;
  el.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{const s=S[id]=S[id]||{};s.s=s.s===b.dataset.a?'':b.dataset.a;save();draw()});
  const m=el.querySelector('.memo');m.onchange=()=>{(S[id]=S[id]||{}).m=m.value;save()}});
 $('ca').onclick=()=>csv(Q);$('cf').onclick=()=>csv(Q.filter(q=>S[q.id]?.s==='fix'||S[q.id]?.r));
 $('ri').onclick=()=>{$('rbox').hidden=!$('rbox').hidden};
 $('rok').onclick=()=>{const t=$('rt').value;let n=0,miss=0;
  t.split('【日本史ドリル 誤り報告】').slice(1).forEach(b=>{const id=(b.match(/ID:\s*(\S+)/)||[])[1],cm=((b.match(/コメント:\s*([\s\S]*)$/)||[])[1]||'').trim();
   if(id&&Q.some(q=>q.id===id)){const s=S[id]=S[id]||{};s.r=true;if(cm)s.rn=cm;n++}else miss++});
  save();$('rm').textContent=`${n}件を取り込みました${miss?`（見つからないIDが${miss}件）`:''}`;if(n)setTimeout(()=>{flt.st='rp';draw()},800)};
 $('rst').onclick=()=>{if(confirm('確認済み・要修正の印とメモ、生徒の報告をすべて消します。よろしいですか？')){S={};save();draw()}};
}
function csv(list){
 const H=['ID','時代','種類','問題','正解','誤答1','誤答2','誤答3','解説','直す場所','状態','メモ','生徒の報告'];
 const c=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
 const L=[H.map(c).join(',')];
 list.forEach(q=>{const s=S[q.id]||{},d=q.d||[];L.push([q.id,EN[q.f]||'',T[q.t].name,st(q.p),st(q.a),st(d[0]||''),st(d[1]||''),st(d[2]||''),st(q.why),where(q),s.s==='ok'?'確認済み':s.s==='fix'?'要修正':'',s.m||'',s.r?('あり'+(s.rn?'：'+s.rn:'')):''].map(c).join(','))});
 const blob=new Blob(['﻿'+L.join('\r\n')],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');
 a.href=URL.createObjectURL(blob);a.download='nihonshi-questions.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);
}
draw();
})();
