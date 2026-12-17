// 共通テスト形式の4択で「正解が唯一いちばん長い」割合を調べる。フォルダの中で: node ctlen.js
const fs=require('fs');let tot=0,lg=0;
for(const f of fs.readdirSync('ctdata').filter(x=>x.endsWith('.js'))){const it=new Function(fs.readFileSync('ctdata/'+f,'utf8')+'\nreturn CT')();let a=0,l=0;
 for(const q of it){if(q.k==='ab')continue;a++;const L=q.o.map(o=>o.replace(/<[^>]+>/g,'').length),m=Math.max(...L);if(L[q.ans]===m&&L.filter(x=>x===m).length===1)l++}
 console.log(f,a+'問中',l,'問');tot+=a;lg+=l}
console.log('全体',tot,'問中',lg,'問（',(lg/tot*100|0)+'%）  目標は30%以下');
