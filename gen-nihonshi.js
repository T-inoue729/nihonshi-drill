/* 日本史の問題づくり（全時代で共通）
   data.js の AREA / TERMS / EV / PER / SLOTS / WSLOTS / CA / CAX / DIFF / FLOW / SRC / BUNKA から、11種類の問題を自動で作る。
   世界史ドリルの gen-history.js をもとに、史料・時期あて・文化・世界とつなぐ・3択の見分けを追加したもの。 */
const T={
 term:{name:'用語・人物の内容',desc:'この用語・人物の説明は？',ic:'用'},
 who:{name:'内容から用語',desc:'説明にあてはまる用語・人物は？',ic:'誰'},
 order:{name:'テーマの流れ（縦）',desc:'出来事を古い順に並べる',ic:'縦'},
 yoko:{name:'同じ時期の政治・社会・文化（横）',desc:'同じころ、ほかの分野では？',ic:'横'},
 world:{name:'世界とつなぐ',desc:'日本と同じころ、東アジア・欧米では？',ic:'世'},
 cause:{name:'原因と結果',desc:'出来事のつながりをたどる',ic:'因'},
 diff:{name:'見分け',desc:'まぎらわしい組を区別する',ic:'辨'},
 shiryo:{name:'史料を読む',desc:'空欄を補い、史料の名前をあてる',ic:'史'},
 jiki:{name:'時期あて（年表）',desc:'この出来事は年表のどこ？',ic:'期'},
 bunka:{name:'文化・人物',desc:'作品・業績と人物をむすぶ',ic:'文'},
 fig:{name:'図で整理',desc:'流れ図・年表マトリクスの空欄を埋める',ic:'図'}
};
const Q=[];
const AN=AREA;
const fmtY=y=>y<0?'前'+(-y)+'年':y+'年';
const lb=e=>e[3]||fmtY(e[1]);
const rng=s=>()=>(s=(s*1664525+1013904223)%4294967296)/4294967296;
const perm=(n,seed)=>{const r=rng(seed*7919+13),a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* 用語 */
TERMS.forEach((t,i)=>{
 const same=TERMS.filter(o=>o!==t&&o[0]===t[0]),rest=TERMS.filter(o=>o!==t&&o[0]!==t[0]);
 const rows=[...shuf(same),...shuf(rest)].slice(0,3);
 const pick=f=>rows.map(f);
 Q.push({id:'t'+i,t:'term',f:t[0],p:`「<b>${t[1]}</b>」の説明として正しいものは？`,a:t[2],d:pick(o=>o[2]),x:Object.fromEntries(rows.map(o=>[o[2],`これは<b>${o[1]}</b>の説明です。`])),why:`<b>${t[1]}</b>：${t[2]}`});
 if(!t[2].includes(t[1]))Q.push({id:'w'+i,t:'who',f:t[0],p:`<div class="ex">${t[2]}</div><div class="sub">この説明にあてはまる用語・人物は？</div>`,a:t[1],d:pick(o=>o[1]),x:Object.fromEntries(rows.map(o=>[o[1],`<b>${o[1]}</b>：${o[2]}`])),why:`<b>${t[1]}</b>：${t[2]}`});
});
/* テーマの流れ（縦）：4つずつの窓をずらして出題 */
const LET='アイウエ',ORD={};
EV.forEach(e=>(ORD[e[0]]=ORD[e[0]]||[]).push(e));
Object.entries(ORD).forEach(([ar,list])=>{list.sort((a,b)=>a[1]-b[1]);
 for(let s=0;s+4<=list.length;s++){
  const w=list.slice(s,s+4);let p=perm(4,s+ar.charCodeAt(0));if(p.every((v,i)=>v===i))p=[1,2,3,0];
  const show=p.map(i=>w[i]),L=i=>LET[p.indexOf(i)],ans=w.map((_,i)=>L(i)).join(' → '),wr=[];
  for(let k=1;wr.length<3&&k<80;k++){const q=perm(4,s*31+k+ar.charCodeAt(0)*3).map(i=>LET[i]).join(' → ');if(q!==ans&&!wr.includes(q))wr.push(q)}
  const xo={};
  wr.forEach(sq=>{const ev=sq.split(' → ').map(l=>show[LET.indexOf(l)]);let m='';for(let k=0;k<3;k++)if(ev[k][1]>ev[k+1][1]){m=`この並びでは「${ev[k][2]}」（${lb(ev[k])}）が「${ev[k+1][2]}」（${lb(ev[k+1])}）より前ですが、実際は<b>後</b>のできごとです。`;break}xo[sq]=m});
  const tlh=`<ol class="tl">${w.map((e,i)=>`${i?`<li class="gap">↓ ${Math.abs(e[1]-w[i-1][1])>=2?'約'+Math.abs(e[1]-w[i-1][1])+'年後':'翌年'}</li>`:''}<li><span class="y">${lb(e)}</span>${e[2]}</li>`).join('')}</ol>`;
  Q.push({id:'o'+ar+s,t:'order',f:ar,x:xo,fig:tlh,p:`<div class="sub">【${AN[ar]}】次の出来事を、古い順に並べたものは？</div><div class="ex">${show.map((e,k)=>LET[k]+'　'+e[2]).join('<br>')}</div>`,a:ans,d:wr,
   why:`正しい順：<b>${ans}</b>（古い順の年表は下の図のとおり）`});
 }});
/* 同じ時期の横のつながり：政治・社会・文化（横）／日本と世界（世界とつなぐ） */
const mkSide=(slots,names,idp,type)=>{
 const ks=Object.keys(names),sl={};slots.forEach(s=>ks.forEach(k=>sl[s[1][k]]=[s[0],k]));
 const xs=arr=>Object.fromEntries(arr.map(o=>[o,sl[o]?`これは<b>${sl[o][0]}</b>の${names[sl[o][1]]}のできごとです。`:'']));
 slots.forEach((s,si)=>ks.forEach(A=>ks.forEach(B=>{if(A===B)return;
  const pool=slots.filter((_,j)=>j!==si).map(x=>x[1][B]);
  Q.push({id:idp+si+A+B,t:type,f:'*',p:`<div class="sub">【${s[0]}】${names[A]}で「${s[1][A]}」ころ、</div><div class="ex">${names[B]}では何がおこっていた？</div>`,a:s[1][B],d:shuf(pool).slice(0,3),x:xs(pool),
   why:`【${s[0]}】<br>${ks.map(k=>`<b>${names[k]}</b>：${s[1][k]}`).join('<br>')}`});
 })));
 return {xs};
};
const AK=Object.keys(AREA);
const Y=mkSide(SLOTS,AN,'y','yoko');
const WN=typeof WAREA!=='undefined'?WAREA:{J:'日本',A:'東アジア',W:'欧米'};
mkSide(WSLOTS,WN,'wd','world');
/* 原因と結果 */
CA.forEach((c,i)=>Q.push({id:'c'+i,t:'cause',f:c[0],p:c[1],a:c[2],d:c[3],x:(typeof CAX!=='undefined'&&CAX[i])?Object.fromEntries(c[3].map((o,j)=>[o,CAX[i][j]||''])):{},why:c[4]}));
/* 見分け（2つ〜3つの組） */
DIFF.forEach((g,gi)=>{const f=g[0],items=g[1],all=items.map(it=>`<b>${it[0]}</b>：${it[1].join('／')}`).join('<br>');
 items.forEach((it,ii)=>it[1].forEach((st,si)=>{
  const others=items.filter((_,j)=>j!==ii),own=new Set(items.map(o=>o[0])),pad=[];
  if(others.length<3)shuf(DIFF.filter((_,j)=>j!==gi).flatMap(h=>h[1])).forEach(o=>{if(others.length+pad.length<3&&!own.has(o[0])&&!pad.some(q=>q[0]===o[0])&&!o[1].some(v=>st.includes(v)||v.includes(st)))pad.push(o)});
  Q.push({id:'d'+gi+'-'+ii+'-'+si,t:'diff',f,p:`「${st}」にあてはまるのは？`,a:it[0],d:[...others,...pad].map(o=>o[0]),
   x:{...Object.fromEntries(others.map(o=>[o[0],`<b>${o[0]}</b>の特徴：${o[1].join('／')}`])),...Object.fromEntries(pad.map(o=>[o[0],`<b>${o[0]}</b>は、この問いとは別のまとまりの用語です。`]))},why:all});
 }))});
/* 史料を読む：①空欄補充 ②史料の名前をあてる */
const SRCT=[...new Set(SRC.map(s=>s[1]))],SRCW={};SRC.forEach(s=>{SRCW[s[1]]=SRCW[s[1]]||s[6]});
SRC.forEach((s,i)=>{const [f,title,kind,text0,blank,wr,why]=s,text=text0.replace(/（　+）/g,'（　　）'),lab=kind==='原文'?'史料（原文の一部）':'史料（内容を要約）';
 const bold=text.replace('（　　）',`<b>${blank}</b>`).replace('（　　　）',`<b>${blank}</b>`),plain=text.replace('（　　）',blank).replace('（　　　）',blank);
 Q.push({id:'s'+i+'a',t:'shiryo',f,p:`<div class="sub">${lab}${title.includes(blank)?'':'｜'+title}　空欄にあてはまる語句は？</div><div class="ex">${text}</div>`,a:blank,d:wr,x:{},why:`<b>${title}</b>：${bold}<br>${why}`});
 const od=shuf(SRCT.filter(x=>x!==title)).slice(0,3);
 Q.push({id:'s'+i+'b',t:'shiryo',f,p:`<div class="sub">${lab}　この史料の名称は？</div><div class="ex">${plain}</div>`,a:title,d:od,x:Object.fromEntries(od.map(o=>[o,`<b>${o}</b>：${SRCW[o]}`])),why:`これは<b>${title}</b>の一部です。<br>${why}`});
});
/* 時期あて：年表（時期区分Ⅰ〜Ⅴ）のどこか */
const PL=PER.map(p=>`${p[0]}　${p[1]}（${p[2]}〜${p[3]}年）`);
EV.forEach((e,i)=>{const pi=PER.findIndex(p=>e[1]>=p[2]&&e[1]<=p[3]);if(pi<0)return;
 const near=PER.map((_,j)=>j).filter(j=>j!==pi).sort((a,b)=>Math.abs(a-pi)-Math.abs(b-pi)||a-b).slice(0,3),idx=[pi,...near].sort((a,b)=>a-b);
 const same=EV.filter(o=>o[1]>=PER[pi][2]&&o[1]<=PER[pi][3]).sort((a,b)=>a[1]-b[1]);
 Q.push({id:'j'+i,t:'jiki',f:e[0],fixed:true,o:idx.map(j=>PL[j]),a:PL[pi],d:near.map(j=>PL[j]),
  x:Object.fromEntries(near.map(j=>[PL[j],`この出来事は${lb(e)}なので、${PER[j][0]}（${PER[j][2]}〜${PER[j][3]}年）ではありません。`])),
  p:`<div class="sub">【${AN[e[0]]}】次の出来事がおこったのは、年表のどの時期？</div><div class="ex">${e[2]}</div>`,
  why:`<b>${e[2]}</b>は${lb(e)}。年表の<b>${PL[pi]}</b>にあたります。<div class="sub">この時期の出来事（古い順）</div>`,
  fig:`<ol class="tl">${same.map(o=>`<li><span class="y">${lb(o)}</span>${o===e?'<b>'+o[2]+'</b>':o[2]}</li>`).join('')}</ol>`});
});
/* 文化・人物：作品→人物／人物→作品／潮流→作品 */
const BP={};BUNKA.forEach(b=>{if(b[3])(BP[b[3]]=BP[b[3]]||[]).push(b[2])});
const uq=a=>[...new Set(a)];
BUNKA.forEach((b,i)=>{const [ry,fld,work,per]=b;
 const oth=BUNKA.filter(o=>o[3]&&o[3]!==per),sf=o=>o[1]===fld;
 const dp=uq([...shuf(oth.filter(sf)).map(o=>o[3]),...shuf(oth.filter(o=>!sf(o))).map(o=>o[3])]).slice(0,3);
 if(per)Q.push({id:'b'+i+'a',t:'bunka',f:'K',p:`<div class="sub">【${ry}／${fld}】</div><div class="ex">${work}</div><div class="sub">この作品・業績の人物は？</div>`,a:per,d:dp,x:Object.fromEntries(dp.map(n=>[n,`<b>${n}</b>：${BP[n].join('、')}`])),why:`${work}は、<b>${per}</b>の作品・業績（${ry}）です。`});
 const dw=uq([...shuf(oth.filter(sf)).map(o=>o[2]),...shuf(oth.filter(o=>!sf(o))).map(o=>o[2])]).slice(0,3),by={};BUNKA.forEach(o=>by[o[2]]=o[3]);
 if(per)Q.push({id:'b'+i+'b',t:'bunka',f:'K',p:`<div class="sub">【${fld}】</div><div class="ex">${per}</div><div class="sub">この人物の代表的な作品・業績は？</div>`,a:work,d:dw,x:Object.fromEntries(dw.map(w=>[w,`<b>${w}</b>は、${by[w]}の作品・業績です。`])),why:`<b>${per}</b>：${BP[per].join('、')}（${ry}）`});
 const oc=BUNKA.filter(o=>o[0]!==ry),dc=uq([...shuf(oc.filter(sf)).map(o=>o[2]),...shuf(oc.filter(o=>!sf(o))).map(o=>o[2])]).slice(0,3),bt={};BUNKA.forEach(o=>bt[o[2]]=o);
 Q.push({id:'b'+i+'c',t:'bunka',f:'K',p:`<div class="sub">【${fld}】</div><div class="ex">${ry}</div><div class="sub">この潮流・分類にあてはまる作品・業績は？</div>`,a:work,d:dc,x:Object.fromEntries(dc.map(w=>[w,`<b>${w}</b>は、${bt[w][3]}の作品・業績で、<b>${bt[w][0]}</b>です。`])),why:`${work}${per?'（'+per+'）':''}は<b>${ry}</b>です。`});
});
/* 図で整理：①流れ図（SVG）の空欄 ②年表マトリクス（表）の空欄 */
const flowSvg=(nodes,hide,reveal)=>{
 const W=320,H=44,G=20,h=nodes.length*(H+G)-G+4;
 let s=`<svg class="fig" viewBox="0 0 ${W} ${h}" role="img" aria-label="流れ図">`;
 nodes.forEach((n,i)=>{const y=i*(H+G)+2,q=i===hide,cls=q?(reveal?'na':'nq'):'nb';
  s+=`<rect class="${cls}" x="4" y="${y}" width="${W-8}" height="${H}" rx="9"/>`;
  if(q&&!reveal)s+=`<text class="qm" x="${W/2}" y="${y+H/2+8}" text-anchor="middle">？</text>`;
  else s+=`<text class="nm" x="16" y="${y+H/2+5}">${n[0]}</text><text class="pt" x="${W-14}" y="${y+H/2+4}" text-anchor="end">${n[1]}</text>`;
  if(i<nodes.length-1){const x=W/2,y1=y+H+2,y2=y+H+G-3;s+=`<path class="ar" d="M${x} ${y1} V${y2-4}"/><path class="ah" d="M${x-5} ${y2-6} L${x} ${y2} L${x+5} ${y2-6} Z"/>`}
 });return s+'</svg>'};
const FN={};FLOW.forEach((f,fi)=>f[2].forEach((n,i)=>FN[n[0]]=[f[1],i,n[1],f[0]]));
FLOW.forEach((f,fi)=>f[2].forEach((n,i)=>{
 const names=f[2].map(x=>x[0]),inArea=FLOW.filter(g=>g!==f&&g[0]===f[0]).flatMap(g=>g[2].map(x=>x[0])),others=FLOW.filter(g=>g!==f).flatMap(g=>g[2].map(x=>x[0]));
 const d=uniq([...shuf(names.filter(x=>x!==n[0])).slice(0,3),...shuf(inArea),...shuf(others)]).filter(x=>x!==n[0]).slice(0,3);
 Q.push({id:'f'+fi+'-'+i,t:'fig',f:f[0],p:`<div class="sub">【${f[1]}】図の「？」にあてはまるのは？</div>`,pf:flowSvg(f[2],i,false),a:n[0],d,
  x:Object.fromEntries(d.map(o=>[o,FN[o]?`<b>${o}</b>は「${FN[o][0]}」の${FN[o][1]+1}番目（${FN[o][2]}）です。`:'']) ),
  fig:flowSvg(f[2],i,true),why:`<b>${f[1]}</b>：${f[2].map(x=>x[0]).join(' → ')}<br>「？」は<b>${n[0]}</b>（${n[1]}）です。`});
}));
const mxHtml=(si,A,reveal)=>`<table class="mx"><thead><tr><th></th>${AK.map(k=>`<th>${AN[k]}</th>`).join('')}</tr></thead><tbody>${SLOTS.map((s,j)=>`<tr><th>${s[0]}</th>${AK.map(k=>{const hid=j===si&&k===A;return `<td${hid?` class="${reveal?'rv':'hq'}"`:''}>${hid&&!reveal?'？':s[1][k]}</td>`}).join('')}</tr>`).join('')}</tbody></table>`;
SLOTS.forEach((sl,si)=>AK.forEach(A=>{
 const pool=SLOTS.filter((_,j)=>j!==si).map(x=>x[1][A]),d=shuf(pool).slice(0,3);
 Q.push({id:'m'+si+A,t:'fig',f:'*',p:`<div class="sub">【年表マトリクス】縦は分野の流れ、横は同じ時期。「？」にあてはまるのは？</div>`,pf:mxHtml(si,A,false),a:sl[1][A],d,x:Y.xs(pool),
  fig:mxHtml(si,A,true),why:`【${sl[0]}】${AN[A]}：<b>${sl[1][A]}</b>`});
}));
/* 年表（一覧画面用） */
const tl=()=>[...Object.entries(ORD).map(([ar,l])=>({t:AN[ar]+l.map(e=>e[2]).join(''),h:`<div class="wh"><b>${AN[ar]}の流れ</b></div><div class="wm">${l.map(e=>`<span>${lb(e)}　${e[2]}</span>`).join('')}</div>`})),
 ...SLOTS.map(s=>({t:s[0]+Object.values(s[1]).join(''),h:`<div class="wh"><b>${s[0]}</b><span class="obj">同じ時期の政治・社会・文化</span></div><div class="wm">${AK.map(k=>`<span><b>${AN[k]}</b>　${s[1][k]}</span>`).join('')}</div>`})),
 ...WSLOTS.map(s=>({t:s[0]+Object.values(s[1]).join(''),h:`<div class="wh"><b>${s[0]}</b><span class="obj">日本と世界</span></div><div class="wm">${Object.keys(WN).map(k=>`<span><b>${WN[k]}</b>　${s[1][k]}</span>`).join('')}</div>`}))];
