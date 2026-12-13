/* Nexus Arcade ortak katmanı: AdSense + Supabase sonuç kaydı + sıralama + sahte reklam ödüllerini kapatma.
   Her oyun sayfasında, en alta tek satır:  <script src="nexus-platform.js" defer></script>  */
(function(){
  const PUB="ca-pub-9006847513005118";
  const path=(location.pathname.split("/").pop()||"").toLowerCase(),title=(document.title||"").toLowerCase();
  const probe=path+" "+title;
  const GAME=/carrom/.test(probe)?"carrom":/ludo/.test(probe)?"ludo":/domino/.test(probe)?"domino":/tavla|backgammon/.test(probe)?"klasik-tavla":/okey/.test(probe)?"okey-101":/solitaire/.test(probe)?"solitaire":/haf[ıi]za/.test(probe)?"hafiza-kartlari":/satran/.test(probe)?"satranc-ustasi":null;
  const lang=((document.documentElement.lang||navigator.language||"en")+"").slice(0,2);
  const TX={tr:["Sıralama","Henüz kayıt yok","Ödüllü reklamlar yakında"],en:["Leaderboard","No scores yet","Rewarded ads coming soon"],de:["Rangliste","Noch keine Einträge","Belohnte Werbung folgt"],fr:["Classement","Aucun score","Pubs récompensées bientôt"],es:["Clasificación","Sin puntuaciones","Anuncios con premio pronto"],it:["Classifica","Nessun punteggio","Annunci con premio in arrivo"],ru:["Рейтинг","Пока нет записей","Реклама за награду скоро"],ar:["الترتيب","لا توجد نتائج","الإعلانات المكافئة قريبًا"],pt:["Ranking","Sem pontuações","Anúncios premiados em breve"],ja:["ランキング","記録なし","報酬広告は近日公開"],ko:["순위","기록 없음","보상형 광고 준비 중"],zh:["排行榜","暂无记录","奖励广告即将推出"]};
  const T=i=>(TX[lang]||TX.en)[i];

  /* 1) Google AdSense (otomatik reklamlar) */
  document.querySelectorAll('script[src*="adsbygoogle.js"]').forEach(s=>{if(s.src.indexOf(PUB)<0)s.remove()});
  if(!document.querySelector('script[src*="adsbygoogle.js?client='+PUB+'"]')){
    const s=document.createElement("script");s.async=true;s.crossOrigin="anonymous";
    s.src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client="+PUB;document.head.appendChild(s);
  }

  /* 2) Supabase */
  function load(src,cb){const s=document.createElement("script");s.src=src;s.onload=cb;document.head.appendChild(s)}
  function loadDB(cb){
    if(window.NexusDB)return cb();
    const go=()=>load("nexus-db.js",cb);
    window.supabase?go():load("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js",go);
  }
  function report(won,score,oppElo){if(!GAME)return;loadDB(()=>{try{NexusDB.report(GAME,!!won,score||0,oppElo||1200)}catch(e){}})}
  window.NexusPlatform={game:GAME,report};

  /* 3) Oyunlara kancalar: oyun kodunu değiştirmeden sonuç yakalar */
  function wrap(name,fn){const o=window[name];if(typeof o!=="function")return;window[name]=function(){const r=o.apply(this,arguments);try{fn(arguments,r)}catch(e){}return r}}
  function hooks(){
    if(window.NexusCore&&typeof NexusCore.recordMatchResult==="function"){
      const o=NexusCore.recordMatchResult;NexusCore.recordMatchResult=function(g,won,pts){const r=o.apply(this,arguments);report(won,pts);return r};
    }
    if(GAME==="carrom")wrap("win",a=>{if(typeof S!=="undefined"&&S&&S.mode==="cpu")report(a[0]===0,100)});
    if(GAME==="ludo")wrap("win",a=>{const G=a[0],pl=a[1];report(teamOf(pl)===teamOf(G.me),100)});
    if(GAME==="domino")wrap("finishMatchUI",a=>report(a[0],a[0]?200:0,typeof elo!=="undefined"?elo:1200));
    if(GAME==="klasik-tavla")wrap("finishGame",()=>{if(G.mode==="ai"||G.mode==="online"){const me=G.mode==="ai"?0:G.me;report(G.over&&G.over.winner===me,100*(G.over?G.over.pts:1))}});
    if(GAME==="okey-101")wrap("settle",()=>{const T=G.cfg.team?[G.score[0]+G.score[2],G.score[1]+G.score[3]]:G.score,mn=Math.min(...T),tie=T.every(x=>x===T[0]);report(!tie&&T[0]===mn,100)});
    // Sahte "reklam izle, ödül kazan" akışlarını kapat (AdSense politikası; gerçek ödüllü reklam onayı gelene kadar)
    const off=()=>{const m=T(2);try{typeof toast==="function"?toast(m,0):alert(m)}catch(e){alert(m)}};
    if(GAME==="okey-101"){
      // Telefonda sağ sütun taşıp "taş at" yuvasını kapatmasın diye yerleşimi sıkıştır
      const st=document.createElement("style");
      st.textContent="@media (max-height:600px){#mid{min-height:0}.side{min-height:0}#acts{min-height:0;overflow-y:auto;flex:1 1 0}.dslot{flex:0 0 auto}#d0,#d3{position:relative;z-index:6}}";
      document.head.appendChild(st);
      // 🏆 düğmesi oyun sırasında ekrandaki düğmelerin üstüne binmesin: sadece giriş ekranında görünsün
      setInterval(()=>{const b=document.getElementById("nx-btn"),l=document.getElementById("lobby");if(b&&l)b.style.display=getComputedStyle(l).display==="none"?"none":"block"},400);
      // Telefonda kolay taş atma: seçili taşa ikinci kez dokununca taş atılır
      const _sel=window.selTile;
      window.selTile=function(id){
        try{if(G&&G.sel===id&&G.turn===0&&G.phase==="discard"&&!G.over)return humanDiscard()}catch(e){}
        return _sel.apply(this,arguments)};
      window.watchAd=off;window.adClaim=()=>{};
      // Gerçek olmayan "Canlı Masalar" bölümünü ve sahte reklam düğmelerini gizle
      const t=document.getElementById("tables");if(t)t.style.display="none";
      document.querySelectorAll('[onclick*="watchAd"]').forEach(b=>b.style.display="none");
      document.querySelectorAll("#rules .rc p").forEach(p=>{p.textContent=p.textContent.replace(" Çip bitince reklam izleyerek +500 çip alabilirsin.","")});
    }
    if(GAME==="domino"){window.triggerRewardedAd=off}
  }

  /* 4) Sıralama düğmesi */
  function board(){
    loadDB(async()=>{
      let d=document.getElementById("nx-lb");if(d)d.remove();
      d=document.createElement("div");d.id="nx-lb";
      d.style.cssText="position:fixed;inset:0;background:#000b;z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px";
      const rows=await NexusDB.gameBoard(GAME,20)||[];
      d.innerHTML='<div style="background:#0f172a;color:#f8fafc;border:1px solid #38bdf8;border-radius:14px;padding:16px;max-width:360px;width:100%;max-height:80vh;overflow:auto;font:14px system-ui"><b style="font-size:16px">🏆 '+T(0)+'</b><div style="margin-top:10px;display:flex;flex-direction:column;gap:5px">'+
        (rows.length?rows.map((r,i)=>'<div style="display:flex;justify-content:space-between;background:#0a1020;padding:6px 10px;border-radius:8px"><span>'+(i+1)+'. '+((r.profiles&&r.profiles.name)||"?").replace(/[<>&]/g,"")+'</span><b style="color:#f59e0b">'+r.best+'</b></div>').join(""):'<span style="opacity:.7">'+T(1)+'</span>')+
        '</div></div>';
      d.onclick=e=>{if(e.target===d)d.remove()};document.body.appendChild(d);
    });
  }
  function button(){
    if(!GAME)return;const b=document.createElement("button");b.id="nx-btn";b.textContent="🏆";b.title=T(0);
    b.style.cssText="position:fixed;right:10px;bottom:10px;z-index:9999;width:42px;height:42px;border-radius:50%;border:1px solid #f59e0b;background:#0f172acc;color:#fff;font-size:20px;cursor:pointer";
    b.onclick=board;document.body.appendChild(b);
  }
  hooks();button();loadDB(()=>{});
})();
