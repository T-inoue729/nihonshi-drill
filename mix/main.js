/* 総合ドリル：5時代の問題をまぜて出題＋時代をまたぐ新しい問題（時代あて・テーマ史・新旧くらべ）。
   学習記録は各時代のドリルと共有（どちらで解いても、習得が両方に反映される）。 */
(async()=>{
const app=document.getElementById('app');
app.innerHTML='<p class="sub" style="margin:40px 0;text-align:center">問題を準備しています…</p>';
let A;try{A=await loadAll('../')}catch(e){app.innerHTML='<p class="sub" style="margin:40px 0">読み込めませんでした。通信できる場所で、いちど開いてください。<br><small>くわしい原因：'+String(e&&e.message||e).replace(/</g,'&lt;')+'</small></p>';return}
const {Q,T,ERAS,loadP,saveP}=A;
Drill({key:'nihonshi-mix-v1',app:'mix',prefix:'nihonshi',title:'日本史 総合',hubName:'日本史ドリル一覧',
 sub:'5つの時代をまぜて解く｜時代をまたぐ「通史」の問題つき',
 rule:'<b>通史の力をつける</b>　各時代の問題をまぜて出題します。<b>時</b>＝出来事がどの時代か、<b>通</b>＝テーマ史を古い順に、<b>新</b>＝新旧くらべ、の3種類が、時代をまたぐ新しい問題です。学習記録は、各時代のドリルと共通です。',
 src:'範囲：原始・古代〜現代（各時代のドリルと同じ問題＋通史の問題）。問題と解説は新しく作成しています。',
 T,MODES:['era','tema','rel','term','who','order','yoko','world','cause','diff','shiryo','jiki','bunka','fig','ctsrc','ctab','ctfig','cttalk'],Q,
 loadP,saveP,resetMsg:'5つの時代すべての学習記録を消します（各時代のドリルの記録も消えます）。よろしいですか？',
 link:{href:'../link/',byQ:true,label:'世界史ドリルとくらべる',sub:'同じころの世界を、日本史と世界史の対応表で見る'},
 filterLabel:'時代でしぼる',
 filters:[['all','全部'],...ERAS.map(x=>[x[0],x[1]]),['mix','通史']]});
})();
