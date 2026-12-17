/* 共通テスト形式の問題（資料を読む／正誤の組合せ／図表を読む／会話文・探究）を作る共通部品。
   問題は各ドリルの ctdata/○○.js に「項目」として書き、ここで問題（Q）に変換します。
   項目の書き方は README.md の「共通テスト形式の問題の書き方」を参照。 */
const CT_T={
 ctsrc:{name:'資料を読む',desc:'史料・条文・文章を読んで、読み取れることを選ぶ',ic:'資'},
 ctab:{name:'正誤の組合せ',desc:'a・bの文の正誤の組合せを選ぶ',ic:'組'},
 ctfig:{name:'図表を読む',desc:'グラフ・表を読み取って答える',ic:'表'},
 cttalk:{name:'会話文・探究',desc:'生徒と先生の会話から考える',ic:'話'}};
const CT_TYPES=['ctsrc','ctab','ctfig','cttalk'];
function ctFig(s){
 const E=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;');
 const COL=['#4a78c2','#d0793a','#4b9a6a','#8a62b8'];
 const head=s.title?`<div class="ctft">${s.title}</div>`:'';
 const note=`<div class="ctfn">${s.note||'図は学習用に作成したものです。'}</div>`;
 if(s.type==='table'){
  return `<div class="ctfig">${head}<div class="ctscroll"><table class="ctt"><thead><tr>${s.head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${s.rows.map(r=>`<tr>${r.map((c,i)=>i?`<td>${c}</td>`:`<th>${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>${note}</div>`;
 }
 if(s.type==='stack'){
  return `<div class="ctfig">${head}${s.labels.map((lb,i)=>`<div class="ctsr"><span class="ctsl">${lb}</span><span class="ctsb">${s.series.map((x,k)=>x.v[i]>0?`<i style="width:${x.v[i]}%;background:${COL[k]}">${x.v[i]}</i>`:'').join('')}</span></div>`).join('')}<div class="ctleg">${s.series.map((x,k)=>`<span><i style="background:${COL[k]}"></i>${x.name}</span>`).join('')}</div>${s.unit?`<div class="ctfn">単位：${s.unit}</div>`:''}${note}</div>`;
 }
 const W=360,H=200,L=40,R=10,Tp=14,B=34,n=s.labels.length,ns=s.series.length;
 const all=s.series.flatMap(x=>x.v),mx=s.max!=null?s.max:(()=>{const m=Math.max(...all),p=Math.pow(10,Math.floor(Math.log10(m||1))),u=m/p;return (u<=1?1:u<=2?2:u<=5?5:10)*p})();
 const mn=s.min!=null?s.min:0,Y=v=>Tp+(H-Tp-B)*(1-(v-mn)/(mx-mn)),pw=(W-L-R)/n;
 let g='';
 for(let i=0;i<=4;i++){const v=mn+(mx-mn)*i/4,y=Y(v);g+=`<line x1="${L}" x2="${W-R}" y1="${y}" y2="${y}" stroke="currentColor" opacity=".15"/><text x="${L-4}" y="${y+3}" font-size="9" text-anchor="end" fill="currentColor">${+v.toFixed(2)}</text>`}
 if(s.type==='bar'){
  const bw=Math.min(28,pw*0.8/ns);
  s.series.forEach((x,k)=>x.v.forEach((v,i)=>{const cx=L+pw*i+pw/2-(ns*bw)/2+k*bw,y=Y(v);g+=`<rect x="${cx}" y="${y}" width="${bw-1}" height="${Y(mn)-y}" fill="${COL[k]}"/>`+(s.vals===false?'':`<text x="${cx+bw/2}" y="${y-2}" font-size="8" text-anchor="middle" fill="currentColor">${v}</text>`)}));
 }else{
  s.series.forEach((x,k)=>{g+=`<polyline fill="none" stroke="${COL[k]}" stroke-width="2" points="${x.v.map((v,i)=>`${L+pw*i+pw/2},${Y(v)}`).join(' ')}"/>`+x.v.map((v,i)=>`<circle cx="${L+pw*i+pw/2}" cy="${Y(v)}" r="2.6" fill="${COL[k]}"/>`+(s.vals===false?'':`<text x="${L+pw*i+pw/2}" y="${Y(v)-5}" font-size="8" text-anchor="middle" fill="currentColor">${v}</text>`)).join('')});
 }
 g+=s.labels.map((lb,i)=>`<text x="${L+pw*i+pw/2}" y="${H-B+13}" font-size="9.5" text-anchor="middle" fill="currentColor">${E(lb)}</text>`).join('');
 g+=`<line x1="${L}" x2="${W-R}" y1="${Y(mn)}" y2="${Y(mn)}" stroke="currentColor" opacity=".5"/>`;
 const leg=ns>1?`<div class="ctleg">${s.series.map((x,k)=>`<span><i style="background:${COL[k]}"></i>${x.name}</span>`).join('')}</div>`:'';
 return `<div class="ctfig">${head}<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${E(s.title||'グラフ')}" style="width:100%;height:auto;display:block;color:var(--ink)">${g}</svg>${s.unit?`<div class="ctfn">縦軸の単位：${s.unit}</div>`:''}${leg}${note}</div>`;
}
/* items → Q。opt:{areas:{A:'名前'}} */
function ctCompile(items,opt){
 const areas=(opt&&opt.areas)||{},tr=b=>b?'正':'誤';
 return items.map(it=>{
  const t='ct'+it.k,T=CT_T[t];let o,ans,why=it.why||'',fixed=!!it.fixed,x={};
  if(it.k==='ab'){
   const [a,b]=it.s;o=['a　正　b　正','a　正　b　誤','a　誤　b　正','a　誤　b　誤'];ans=o[(a[1]?0:2)+(b[1]?0:1)];fixed=true;
   why=`<b>a：${tr(a[1])}　b：${tr(b[1])}</b><br>`+why;
  }else{o=it.o.slice();ans=o[it.ans];if(it.x)for(const k in it.x)x[o[+k]]=it.x[k]}
  const dlg=it.dlg?`<div class="ctdlg">${it.dlg.map(d=>`<p><b>${d[0]}</b>${d[1]}</p>`).join('')}</div>`:'';
  const ctx=it.ctx?`<div class="ctx">${it.ctx}</div>${it.src?`<div class="ctsrc">${it.src}</div>`:''}`:'';
  const sts=it.k==='ab'?`<div class="ctab">${it.s.map((s,i)=>`<p><b>${'ab'[i]}</b>　${s[0]}</p>`).join('')}</div>`:'';
  const p=`<div class="sub">${T.name}${areas[it.a]?'｜'+areas[it.a]:''}</div>${it.lead?`<div class="ctlead">${it.lead}</div>`:''}${dlg}${ctx}${it.fig?ctFig(it.fig):''}${sts}<div class="ctq">${it.q}</div>`;
  return {id:it.id,t,th:it.a,ct:true,p,a:ans,d:o.filter(v=>v!==ans),x,why,fixed,o};
 });
}
