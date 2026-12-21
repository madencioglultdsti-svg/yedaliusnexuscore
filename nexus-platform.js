/* Nexus Arcade ortak katmanı: AdSense + Supabase sonuç kaydı + sıralama + sahte reklam ödüllerini kapatma.
   Her oyun sayfasında, en alta tek satır:  <script src="nexus-platform.js" defer></script>  */
(function(){
  const PUB="ca-pub-9006847513005118";
  const path=(location.pathname.split("/").pop()||"").toLowerCase(),title=(document.title||"").toLowerCase();
  const probe=path+" "+title;
  const GAME=/carrom/.test(probe)?"carrom":/ludo/.test(probe)?"ludo":/domino/.test(probe)?"domino":/tavla|backgammon/.test(probe)?"klasik-tavla":/okey/.test(probe)?"okey-101":/solitaire/.test(probe)?"solitaire":/haf[ıi]za/.test(probe)?"hafiza-kartlari":/satran/.test(probe)?"satranc-ustasi":null;
  const lang=((document.documentElement.lang||navigator.language||"en")+"").slice(0,2);
  const TX={tr:["Sıralama","Henüz kayıt yok","Ödüllü reklamlar yakında"],en:["Leaderboard","No scores yet","Rewarded ads coming soon"],de:["Rangliste","Noch keine Einträge","Belohnte Werbung folgt"],fr:["Classement","Aucun score","Pubs récompensées bientôt"],es:["Clasificación","Sin puntuaciones","Anuncios con premio pronto"],it:["Classifica","Nessun punteggio","Annunci con premio in arrivo"],ru:["Рейтинг","Пока нет записей","Реклама за награду скоро"],ar:["الترتيب","لا توجد نتائج","الإعلانات المكافئة قريبًا"],pt:["Ranking","Sem pontuações","Anúncios premiados em breve"],ja:["ランキング","記録なし","報酬広告は近日公開"],ko:["순위","기록 없음","보상형 광고 준비 중"],zh:["排行榜","暂无记录","奖励广告即将推出"]};
  const TT={tr:["Turnuvalar","Katıl","Katıldın","Bitiş","Aktif turnuva yok","Puan: galibiyet +100, mağlubiyet +10"],en:["Tournaments","Join","Joined","Ends","No active tournament","Points: win +100, loss +10"],de:["Turniere","Beitreten","Beigetreten","Ende","Kein aktives Turnier","Punkte: Sieg +100, Niederlage +10"],fr:["Tournois","Rejoindre","Inscrit","Fin","Aucun tournoi actif","Points : victoire +100, défaite +10"],es:["Torneos","Unirse","Inscrito","Termina","Sin torneo activo","Puntos: victoria +100, derrota +10"],it:["Tornei","Partecipa","Iscritto","Fine","Nessun torneo attivo","Punti: vittoria +100, sconfitta +10"],ru:["Турниры","Участвовать","Вы участвуете","Конец","Нет активных турниров","Очки: победа +100, поражение +10"],ar:["البطولات","انضم","منضم","ينتهي","لا توجد بطولة نشطة","النقاط: فوز +100، خسارة +10"],pt:["Torneios","Participar","Inscrito","Termina","Sem torneio ativo","Pontos: vitória +100, derrota +10"],ja:["トーナメント","参加","参加済み","終了","開催中の大会なし","ポイント: 勝利+100、敗北+10"],ko:["토너먼트","참가","참가함","종료","진행 중인 대회 없음","점수: 승리 +100, 패배 +10"],zh:["锦标赛","参加","已参加","结束","暂无进行中的比赛","积分：胜 +100，负 +10"]};
  const TN=i=>(TT[lang]||TT.en)[i];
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
    const go=()=>load("nexus-db.js?v=5",cb);
    window.supabase?go():load("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js",go);
  }
  function report(won,score,oppElo,tpts){if(!GAME)return;loadDB(async()=>{try{await NexusDB.report(GAME,!!won,score||0,oppElo||1200);await NexusDB.addToJoined(GAME,tpts!=null?tpts:(won?100:10))}catch(e){}})}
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
    if(GAME==="klasik-tavla"){document.querySelectorAll(".adph").forEach(e=>e.remove())}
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
      // Ekranın üstünde, hiçbir şeyin kapatamayacağı bir "TAŞI AT" düğmesi (taş seçiliyken ve sıra sendeyken görünür)
      const ab=document.createElement("button");ab.id="nx-atta";ab.textContent="⬇ TAŞI AT";
      ab.style.cssText="position:fixed;left:50%;top:34px;transform:translateX(-50%);z-index:99998;display:none;padding:9px 20px;border-radius:12px;border:2px solid #fff;background:linear-gradient(#e0303a,#a80f1b);color:#fff;font:800 14px system-ui,sans-serif;box-shadow:0 4px 10px #0008";
      ab.onclick=()=>{try{humanDiscard()}catch(e){}};document.body.appendChild(ab);
      setInterval(()=>{try{const lb=document.getElementById("lobby");ab.style.display=(G&&!G.over&&G.turn===0&&G.phase==="discard"&&G.sel!=null&&getComputedStyle(lb).display==="none")?"block":"none"}catch(e){ab.style.display="none"}},150);
      // Sorun giderme: sayfa adresinin sonuna ?debug=1 eklenirse altta durum çubuğu görünür
      if(/debug/.test(location.search)){const d=document.createElement("div");d.style.cssText="position:fixed;left:0;bottom:0;z-index:100000;background:#000c;color:#0f0;font:10px monospace;padding:2px 4px;pointer-events:none;max-width:100vw";document.body.appendChild(d);
        const log=[];["pointerdown","pointerup","click"].forEach(t=>document.addEventListener(t,e=>{const x=e.target;log.unshift(t+":"+(x.id||String(x.className).slice(0,14)||x.tagName));if(log.length>4)log.pop()},true));
        setInterval(()=>{try{d.textContent="turn="+G.turn+" phase="+G.phase+" sel="+G.sel+" must="+G.must+" | "+log.join(" | ")+" | "+innerWidth+"x"+innerHeight}catch(e){}},300)}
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
  function esc(x){return String(x).replace(/[<>&"]/g,"")}
  function board(){
    loadDB(async()=>{
      let d=document.getElementById("nx-lb");if(d)d.remove();
      d=document.createElement("div");d.id="nx-lb";
      d.style.cssText="position:fixed;inset:0;background:#000b;z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px";
      const rows=await NexusDB.gameBoard(GAME,20)||[];
      const ts=((await NexusDB.tournaments())||[]).filter(t=>t.game===GAME),mine=new Set(((await NexusDB.myEntries())||[]).map(e=>e.tournament_id)),now=Date.now();
      const rowH=(a,b)=>'<div style="display:flex;justify-content:space-between;background:#0a1020;padding:6px 10px;border-radius:8px"><span>'+a+'</span><b style="color:#f59e0b">'+b+'</b></div>';
      const tH=ts.map(t=>{const live=now>=Date.parse(t.starts_at)&&now<Date.parse(t.ends_at),j=mine.has(t.id);
        return '<div style="background:#0a1020;padding:8px 10px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;gap:8px"><span><b>'+esc(t.name)+'</b><br><small style="opacity:.7">'+TN(3)+': '+new Date(t.ends_at).toLocaleDateString()+'</small></span>'+
          (live?(j?'<span style="color:#22c55e">✓ '+TN(2)+'</span>':'<button data-j="'+t.id+'" style="background:#22c55e;border:0;border-radius:7px;padding:6px 12px;font-weight:800;cursor:pointer">'+TN(1)+'</button>'):'<small style="opacity:.6">'+new Date(t.starts_at).toLocaleDateString()+'</small>')+'</div>'}).join("");
      d.innerHTML='<div style="background:#0f172a;color:#f8fafc;border:1px solid #38bdf8;border-radius:14px;padding:16px;max-width:380px;width:100%;max-height:84vh;overflow:auto;font:14px system-ui"><b style="font-size:16px">🏆 '+TN(0)+'</b><div style="margin-top:8px;display:flex;flex-direction:column;gap:6px">'+(tH||'<span style="opacity:.7">'+TN(4)+'</span>')+'</div><div style="font-size:11px;opacity:.6;margin:6px 0 12px">'+TN(5)+'</div><b>'+T(0)+'</b><div style="margin-top:8px;display:flex;flex-direction:column;gap:5px">'+
        (rows.length?rows.map((r,i)=>rowH((i+1)+". "+esc((r.profiles&&r.profiles.name)||"?"),r.best)).join(""):'<span style="opacity:.7">'+T(1)+'</span>')+'</div></div>';
      d.onclick=async e=>{if(e.target===d){d.remove();return}const id=e.target.getAttribute&&e.target.getAttribute("data-j");if(id){e.target.disabled=true;await NexusDB.joinTournament(+id);board()}};
      document.body.appendChild(d);
    });
  }
  function button(){
    if(!GAME)return;const b=document.createElement("button");b.id="nx-btn";b.textContent="🏆";b.title=T(0);
    b.style.cssText="position:fixed;right:10px;bottom:10px;z-index:9999;width:42px;height:42px;border-radius:50%;border:1px solid #f59e0b;background:#0f172acc;color:#fff;font-size:20px;cursor:pointer";
    b.onclick=board;document.body.appendChild(b);
  }
  hooks();button();loadDB(()=>{});
})();
