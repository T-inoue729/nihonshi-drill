/* 共通テスト形式ドリル：資料を読む・正誤の組合せ・図表を読む・会話文。5時代の問題をまとめて出題。
   学習記録は各時代のドリルと共有（どちらで解いても反映される）。 */
(async()=>{
const app=document.getElementById('app');
app.innerHTML='<p class="sub" style="margin:40px 0;text-align:center">問題を準備しています…</p>';
let A;try{A=await loadAll('../')}catch(e){app.innerHTML='<p class="sub" style="margin:40px 0">読み込めませんでした。通信できる場所で、いちど開いてください。<br><small>くわしい原因：'+String(e&&e.message||e).replace(/</g,'&lt;')+'</small></p>';return}
const {Q:ALL,T,ERAS,loadP,saveP}=A;
const Q=ALL.filter(q=>q.ct);
Drill({key:'nihonshi-ct-v1',app:'ct',prefix:'nihonshi',title:'共通テスト形式ドリル',hubName:'日本史ドリル一覧',
 sub:'資料を読む｜正誤の組合せ｜図表を読む｜会話文',
 rule:'<b>共通テストの「読んで考える」力をつける</b>　史料・図表・会話文を読んで答える問題です。<b>資</b>＝史料や文章を読む、<b>組</b>＝a・bの正誤の組合せ、<b>表</b>＝表やグラフを読む、<b>話</b>＝生徒と先生の会話、の4種類。学習記録は、各時代のドリルと共有されます。',
 src:'範囲：原始・古代〜現代。史料は公文書などの一部と、作問者による要約を使っています。図表は学習用に作成したものです。問題と解説は新しく作成しています。',
 T,MODES:['ctsrc','ctab','ctfig','cttalk'],Q,loadP,saveP,
 resetMsg:'共通テスト形式の問題を含む、5つの時代すべての学習記録を消します。よろしいですか？',
 filterLabel:'時代でしぼる',filters:[['all','全部'],...ERAS.map(x=>[x[0],x[1]])]});
})();
