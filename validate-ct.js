// usage（アプリのフォルダの中で）: node validate-ct.js . <名前>   例: node validate-ct.js . kodai
const fs=require('fs'),path=require('path');
const [,,dir,name]=process.argv;
const ct=fs.readFileSync(path.join(dir,'shared/ct.js'),'utf8');
const {CT_T,ctCompile}=new Function(ct+'\nreturn {CT_T,ctCompile}')();
const data=fs.readFileSync(path.join(dir,name==='x'?'':name,'data.js'),'utf8');
const AREA=new Function(data+'\nreturn AREA')();
const items=new Function(fs.readFileSync(path.join(dir,'ctdata',name+'.js'),'utf8')+'\nreturn CT')();
const err=[],ids=new Set(),cnt={},ac={},fixedAns=[0,0,0,0];
const E=m=>err.push(m);
items.forEach((it,n)=>{
 const w=`#${n+1}(${it.id})`;
 if(!/^[a-z0-9\-]+$/i.test(it.id||''))E(w+' idが不正');if(ids.has(it.id))E(w+' id重複');ids.add(it.id);
 if(!['src','ab','fig','talk'].includes(it.k))E(w+' kが不正');cnt[it.k]=(cnt[it.k]||0)+1;
 if(!(it.a in AREA))E(w+' areaキーが不正:'+it.a);ac[it.a]=(ac[it.a]||0)+1;
 if(!it.q||it.q.length<8)E(w+' qが短い');if(!it.why||it.why.length<25)E(w+' whyが短い');
 if(it.k==='ab'){if(!Array.isArray(it.s)||it.s.length!==2||it.s.some(s=>typeof s[0]!=='string'||typeof s[1]!=='boolean'))E(w+' sが不正');}
 else{if(!Array.isArray(it.o)||it.o.length!==4)E(w+' oは4つ');else{if(new Set(it.o).size!==4)E(w+' 選択肢重複');if(!(Number.isInteger(it.ans)&&it.ans>=0&&it.ans<4))E(w+' ans不正');
  it.o.forEach(o=>{if(/すべて|いずれも|どれも/.test(o)&&/正しい|誤り/.test(o))E(w+' 「すべて正しい」型は避ける:'+o)});
  if(it.fixed)fixedAns[it.ans]++;
  const L=it.o.map(o=>o.length),mx=Math.max(...L);if(L[it.ans]===mx&&mx>0&&L.filter(l=>l===mx).length===1&&mx>1.5*(L.reduce((a,b)=>a+b)-mx)/3)E(w+' 正解だけ極端に長い');
  if(it.x)for(const k in it.x)if(!(+k>=0&&+k<4)||+k===it.ans)E(w+' xのキーが不正:'+k);}}
 if(it.k==='src'&&!it.ctx)E(w+' srcにはctxが必要');if(it.k==='src'&&!it.src)E(w+' srcには出典・注記(src)が必要');
 if(it.k==='talk'&&!(Array.isArray(it.dlg)&&it.dlg.length>=2))E(w+' talkにはdlg(2発言以上)が必要');
 if(it.k==='fig'){const f=it.fig;if(!f)E(w+' figが必要');else{
  if(!['bar','line','stack','table'].includes(f.type))E(w+' fig.type不正');
  if(f.type==='table'){if(!f.head||!f.rows||f.rows.some(r=>r.length!==f.head.length))E(w+' table列数不一致')}
  else{if(!f.labels||!f.series)E(w+' labels/series必要');else f.series.forEach(s=>{if(s.v.length!==f.labels.length||s.v.some(v=>typeof v!=='number'))E(w+' series値の数/型');});
   if(f.type==='stack'&&f.series&&f.labels&&f.labels.some((_,i)=>Math.abs(f.series.reduce((a,s)=>a+s.v[i],0)-100)>0.51))E(w+' stackの合計が100でない');}}}
 else if(it.fig)E(w+' fig は k:fig のときだけ');
});
const Q=ctCompile(items,{areas:AREA});
console.log(name,'items',items.length,'種類',JSON.stringify(cnt),'分野',JSON.stringify(ac),'fixedの正解位置',fixedAns.join(','));
if(err.length){console.log('ERRORS',err.length);err.slice(0,40).forEach(e=>console.log(' ',e));process.exit(1)}else console.log('ALL OK',Q.length);
