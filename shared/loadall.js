/* 5つの時代の問題を読み込み、時代をまたぐ問題（時代あて・テーマ史・新旧くらべ）も作る。総合ドリルと模擬テストで共通。
   学習記録は各時代のドリルと共有する（loadP / saveP）。 */
async function loadAll(root){
const ERAS=[['kodai','原始・古代','旧石器時代〜11世紀後半'],['chusei','中世','11世紀後半（院政）〜1573年'],['kinsei','近世','1573年〜19世紀半ば'],['kindai','近代','1853年〜1920年代'],['gendai','現代','1929年〜']];
const EK=e=>'nihonshi-'+e+'-v1';
const txt=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(u);return r.text()};
const gen=await txt(root+'shared/gen-nihonshi.js');
const Q=[],EVS=[],AREAS={};let T0=null;
for(const [e,name] of ERAS){
 const d=await txt(root+e+'/data.js');
 const r=new Function(d+'\n'+gen+'\nreturn {Q,T,EV,AREA}')();
 AREAS[e]=r.AREA;
 T0=T0||r.T;
 r.Q.forEach(q=>Q.push({...q,id:e+':'+q.id,f:e,ek:name}));
 r.EV.forEach(v=>EVS.push({era:e,name,y:v[1],t:v[2],lb:v[3]||(v[1]<0?'前'+(-v[1])+'年':v[1]+'年')}));
}
const ctsrc=await txt(root+'shared/ct.js');
const CTL=new Function(ctsrc+'\nreturn {CT_T,ctCompile}')();
for(const [e,name] of ERAS){let d='';try{d=await txt(root+'ctdata/'+e+'.js')}catch(_){continue}
 const items=new Function(d+'\nreturn CT')();
 CTL.ctCompile(items,{areas:AREAS[e]||{}}).forEach(q=>Q.push({...q,id:e+':'+q.id,f:e,ek:name}))}
const T={...T0,...CTL.CT_T,
 era:{name:'時代あて',desc:'この出来事は、どの時代？',ic:'時'},
 tema:{name:'テーマ史の並べ替え',desc:'時代をまたいで、古い順に並べる',ic:'通'},
 rel:{name:'新旧くらべ',desc:'いちばん古い・いちばん新しいのは？',ic:'新'}};
const sh=shuf,fy=y=>y<0?'前'+(-y)+'年':y+'年';
/* ① 時代あて */
const ERNAME=Object.fromEntries(ERAS.map(x=>[x[0],x[1]])),ERNG=Object.fromEntries(ERAS.map(x=>[x[0],x[2]]));
EVS.forEach((v,i)=>{
 const idx=ERAS.findIndex(x=>x[0]===v.era),near=ERAS.map((x,j)=>[x,Math.abs(j-idx)]).filter(a=>a[1]>0).sort((a,b)=>a[1]-b[1]).slice(0,3).map(a=>a[0]);
 Q.push({id:'mix:era'+i,t:'era',f:'mix',p:`<div class="sub">次の出来事は、どの時代のこと？</div><div class="ex">${v.t}</div>`,a:v.name,d:near.map(x=>x[1]),
  x:Object.fromEntries(near.map(x=>[x[1],`${x[1]}は${x[2]}の時代です。この出来事は${v.lb}です。`])),
  why:`<b>${v.t}</b>は${v.lb}。<b>${v.name}</b>（${ERNG[v.era]}）の出来事です。`});
});
/* ② テーマ史の並べ替え／③ 新旧くらべ（時代をまたぐテーマ） */
const themeSrc=await txt(root+'mix/themes.js');
const TH=new Function(themeSrc+'\nreturn THEMES')();
const LET='アイウエ',rng=s=>()=>(s=(s*1664525+1013904223)%4294967296)/4294967296;
const perm=(n,seed)=>{const r=rng(seed*7919+13),a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const lab=e=>e[2]||fy(e[1]);
const combos=(n,k,seedBase)=>{const out=[],seen=new Set(),r=rng(seedBase);
 for(let s=0;s+k<=n;s++){const c=[...Array(k).keys()].map(i=>s+i);out.push(c);seen.add(c.join())}
 for(let t=0;t<60&&out.length<n+6;t++){const c=[];while(c.length<k){const v=(r()*n)|0;if(!c.includes(v))c.push(v)}c.sort((a,b)=>a-b);if(!seen.has(c.join())){seen.add(c.join());out.push(c)}}
 return out};
TH.forEach((th,ti)=>{
 const ev=[...th[1]].sort((a,b)=>a[1]-b[1]);
 combos(ev.length,4,ti*97+5).forEach((c,ci)=>{
  const w=c.map(i=>ev[i]);
  /* 並べ替え */
  let p=perm(4,ti*31+ci+3);if(p.every((v,i)=>v===i))p=[1,2,3,0];
  const show=p.map(i=>w[i]),L=i=>LET[p.indexOf(i)],ans=w.map((_,i)=>L(i)).join(' → '),wr=[];
  for(let k=1;wr.length<3&&k<80;k++){const q=perm(4,ti*131+ci*17+k).map(i=>LET[i]).join(' → ');if(q!==ans&&!wr.includes(q))wr.push(q)}
  const xo={};wr.forEach(sq=>{const o=sq.split(' → ').map(l=>show[LET.indexOf(l)]);let m='';for(let k=0;k<3;k++)if(o[k][1]>o[k+1][1]){m=`この並びでは「${o[k][0]}」（${lab(o[k])}）が「${o[k+1][0]}」（${lab(o[k+1])}）より先になっていますが、実際は逆です。`;break}xo[sq]=m});
  const tlh=`<ol class="tl">${w.map((e,i)=>`<li><span class="y">${lab(e)}</span>${e[0]}</li>`).join('')}</ol>`;
  Q.push({id:'mix:th'+ti+'-'+ci,t:'tema',f:'mix',x:xo,fig:tlh,p:`<div class="sub">【${th[0]}】次の出来事を、古い順に並べたものは？</div><div class="ex">${show.map((e,k)=>LET[k]+'　'+e[0]).join('<br>')}</div>`,a:ans,d:wr,why:`正しい順：<b>${ans}</b>（古い順の年表は下の図のとおり）`});
  /* 新旧くらべ */
  const newest=ci%2===0,pick=newest?w[3]:w[0],ot=w.filter(e=>e!==pick);
  Q.push({id:'mix:rl'+ti+'-'+ci,t:'rel',f:'mix',p:`<div class="sub">【${th[0]}】次のうち、<b>いちばん${newest?'新しい':'古い'}</b>出来事は？</div>`,a:pick[0],d:ot.map(e=>e[0]),
   x:Object.fromEntries(ot.map(e=>[e[0],`「${e[0]}」は${lab(e)}。${newest?'もっと新しい':'もっと古い'}出来事が選択肢にあります。`])),
   why:`古い順：${w.map(e=>`${lab(e)} ${e[0]}`).join(' → ')}<br>いちばん${newest?'新しい':'古い'}のは<b>${pick[0]}</b>（${lab(pick)}）です。`,fig:tlh});
 });
});
/* 記録は各時代のドリルと共有する */
const split=id=>{const i=id.indexOf(':');return [id.slice(0,i),id.slice(i+1)]};
const loadP=()=>{const P={};[...ERAS.map(x=>x[0]),'mix'].forEach(e=>{let o={};try{o=JSON.parse(localStorage.getItem(e==='mix'?'nihonshi-mix-v1':EK(e)))||{}}catch(_){}
 for(const k of Object.keys(o))P[e+':'+k]=o[k]});return P};
const saveP=P=>{const by={};for(const k of Object.keys(P)){const [e,i]=split(k);(by[e]=by[e]||{})[i]=P[k]}
 [...ERAS.map(x=>x[0]),'mix'].forEach(e=>{try{localStorage.setItem(e==='mix'?'nihonshi-mix-v1':EK(e),JSON.stringify(by[e]||{}))}catch(_){}
  if(e!=='mix'){const qs=Q.filter(q=>q.f===e&&!q.ct);try{localStorage.setItem('nihonshi-hub-'+e,JSON.stringify({m:qs.filter(q=>(P[q.id]?.s||0)>=2).length,n:qs.length}))}catch(_){}}})};
return {Q,T,ERAS,loadP,saveP};
}
