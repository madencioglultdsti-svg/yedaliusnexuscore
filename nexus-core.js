/* Yedalius NexusCore — Universal Game Engine, I18N, Wallet, Daily Streak & Rewarded Ads */
(function () {
  const LANGS = {
    en: { name: "English", play: "Play Now", coins: "Coins", level: "Level", daily: "Daily Bonus", claim: "Claim +100", claimed: "Claimed Today", invite: "Invite Friend", copied: "Invite Link Copied!", watchAd: "Watch Ad (+150 Coins)", close: "Close", sound: "Sound", score: "Score", best: "Best", newGame: "New Game", undo: "Undo", leaderboard: "Global Rank", search: "Search 20 games...", all: "All", board: "Board & Classic", puzzle: "Brain & Puzzle", action: "Action & 3D" },
    tr: { name: "Türkçe", play: "Hemen Oyna", coins: "Altın", level: "Seviye", daily: "Günlük Ödül", claim: "+100 Al", claimed: "Bugün Alındı", invite: "Arkadaş Davet Et", copied: "Davet Linki Kopyalandı!", watchAd: "Reklam İzle (+150 Altın)", close: "Kapat", sound: "Ses", score: "Skor", best: "Rekor", newGame: "Yeni Oyun", undo: "Geri Al", leaderboard: "Küresel Sıra", search: "20 oyun içinde ara...", all: "Tümü", board: "Masa & Klasik", puzzle: "Zekâ & Bulmaca", action: "Aksiyon & 3D" },
    zh: { name: "中文", play: "立即开始", coins: "金币", level: "等级", daily: "每日奖励", claim: "领取 +100", claimed: "今日已领", invite: "邀请好友", copied: "邀请链接已复制!", watchAd: "观看广告 (+150 金币)", close: "关闭", sound: "音效", score: "得分", best: "最高分", newGame: "新游戏", undo: "撤销", leaderboard: "全球排名", search: "搜索20款游戏...", all: "全部", board: "棋牌经典", puzzle: "益智解谜", action: "动作与3D" },
    hi: { name: "हिन्दी", play: "अभी खेलें", coins: "सिक्के", level: "स्तर", daily: "दैनिक बोनस", claim: "+100 प्राप्त करें", claimed: "आज लिया गया", invite: "मित्र को आमंत्रित करें", copied: "लिंक कॉपी हो गया!", watchAd: "विज्ञापन देखें (+150 सिक्के)", close: "बंद करें", sound: "ध्वनि", score: "स्कोर", best: "सर्वश्रेष्ठ", newGame: "नया खेल", undo: "पूर्ववत", leaderboard: "वैश्विक रैंक", search: "20 गेम खोजें...", all: "सभी", board: "बोर्ड और क्लासिक", puzzle: "पहेली", action: "एक्शन और 3D" },
    es: { name: "Español", play: "Jugar Ahora", coins: "Monedas", level: "Nivel", daily: "Bono Diario", claim: "Reclamar +100", claimed: "Reclamado Hoy", invite: "Invitar Amigo", copied: "¡Enlace Copiado!", watchAd: "Ver Anuncio (+150)", close: "Cerrar", sound: "Sonido", score: "Puntos", best: "Récord", newGame: "Nuevo Juego", undo: "Deshacer", leaderboard: "Ranking Global", search: "Buscar 20 juegos...", all: "Todos", board: "Mesa y Clásicos", puzzle: "Puzles", action: "Acción y 3D" },
    de: { name: "Deutsch", play: "Jetzt Spielen", coins: "Münzen", level: "Level", daily: "Tagesbonus", claim: "+100 Holen", claimed: "Heute Geholt", invite: "Freund Einladen", copied: "Link Kopiert!", watchAd: "Werbung (+150 Münzen)", close: "Schließen", sound: "Ton", score: "Punkte", best: "Rekord", newGame: "Neues Spiel", undo: "Zurück", leaderboard: "Weltrangliste", search: "20 Spiele durchsuchen...", all: "Alle", board: "Brett & Klassiker", puzzle: "Rätsel", action: "Action & 3D" },
    fr: { name: "Français", play: "Jouer", coins: "Pièces", level: "Niveau", daily: "Bonus Quotidien", claim: "Prendre +100", claimed: "Pris Aujourd'hui", invite: "Inviter un Ami", copied: "Lien Copié !", watchAd: "Pub (+150 Pièces)", close: "Fermer", sound: "Son", score: "Score", best: "Record", newGame: "Nouvelle Partie", undo: "Annuler", leaderboard: "Classement", search: "Rechercher 20 jeux...", all: "Tous", board: "Plateau & Classiques", puzzle: "Casse-tête", action: "Action & 3D" },
    pt: { name: "Português", play: "Jogar Agora", coins: "Moedas", level: "Nível", daily: "Bônus Diário", claim: "Resgatar +100", claimed: "Resgatado Hoje", invite: "Convidar Amigo", copied: "Link Copiado!", watchAd: "Ver Anúncio (+150)", close: "Fechar", sound: "Som", score: "Pontos", best: "Recorde", newGame: "Novo Jogo", undo: "Desfazer", leaderboard: "Ranking Global", search: "Buscar 20 jogos...", all: "Todos", board: "Tabuleiro", puzzle: "Quebra-cabeça", action: "Ação e 3D" },
    ar: { name: "العربية", play: "العب الآن", coins: "عملات", level: "المستوى", daily: "مكافأة يومية", claim: "احصل على +100", claimed: "تم الاستلام", invite: "ادعُ صديقاً", copied: "تم نسخ الرابط!", watchAd: "شاهد إعلان (+150)", close: "إغلاق", sound: "الصوت", score: "النتيجة", best: "الأفضل", newGame: "لعبة جديدة", undo: "تراجع", leaderboard: "الترتيب العالمي", search: "ابحث في 20 لعبة...", all: "الكل", board: "ألواح وكلاسيك", puzzle: "ألغاز", action: "أكشن و 3D" },
    ru: { name: "Русский", play: "Играть", coins: "Монеты", level: "Уровень", daily: "Ежедневный бонус", claim: "Забрать +100", claimed: "Получено", invite: "Пригласить друга", copied: "Ссылка скопирована!", watchAd: "Реклама (+150 монет)", close: "Закрыть", sound: "Звук", score: "Счёт", best: "Рекорд", newGame: "Новая игра", undo: "Отмена", leaderboard: "Мировой рейтинг", search: "Поиск по 20 играм...", all: "Все", board: "Настольные", puzzle: "Головоломки", action: "Экшн и 3D" },
    ja: { name: "日本語", play: "今すぐプレイ", coins: "コイン", level: "レベル", daily: "デイリーボーナス", claim: "+100 受け取る", claimed: "受取済", invite: "友達を招待", copied: "リンクをコピーしました!", watchAd: "広告を見る (+150)", close: "閉じる", sound: "サウンド", score: "スコア", best: "ベスト", newGame: "新規ゲーム", undo: "戻す", leaderboard: "世界ランキング", search: "20種類のゲームを検索...", all: "すべて", board: "ボード＆定番", puzzle: "パズル", action: "アクション＆3D" },
    ko: { name: "한국어", play: "지금 플레이", coins: "코인", level: "레벨", daily: "일일 보너스", claim: "+100 받기", claimed: "오늘 수령함", invite: "친구 초대", copied: "초대 링크 복사됨!", watchAd: "광고 보기 (+150 코인)", close: "닫기", sound: "사운드", score: "점수", best: "최고기록", newGame: "새 게임", undo: "실행 취소", leaderboard: "글로벌 순위", search: "20개 게임 검색...", all: "전체", board: "보드 & 클래식", puzzle: "퍼즐", action: "액션 & 3D" }
  };

  const STORAGE_KEY = "ync_profile_v1";
  const defaultProfile = {
    lang: (navigator.language || "en").slice(0, 2).toLowerCase(),
    coins: 250,
    xp: 0,
    streak: 1,
    lastDaily: "",
    sound: true,
    playerId: "YN-" + Math.random().toString(36).substring(2, 7).toUpperCase(),
    bestScores: {}
  };

  function loadProfile() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      const merged = { ...defaultProfile, ...saved };
      if (!LANGS[merged.lang]) merged.lang = "en";
      return merged;
    } catch (_) {
      return { ...defaultProfile };
    }
  }

  let profile = loadProfile();

  // Check referral bonus once
  try {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get("ref");
    if (ref && ref !== profile.playerId && !localStorage.getItem("ync_ref_used")) {
      localStorage.setItem("ync_ref_used", ref);
      profile.coins += 200;
      saveProfile();
    }
  } catch (_) {}

  function saveProfile() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); } catch (_) {}
  }

  let audioCtx = null;
  function beep(freq = 520, dur = 0.08, type = "sine", vol = 0.08) {
    if (!profile.sound) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(vol, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + dur);
    } catch (_) {}
  }

  window.NexusCore = {
    LANGS,
    getProfile: () => profile,
    t: (key) => (LANGS[profile.lang] && LANGS[profile.lang][key]) || LANGS.en[key] || key,
    setLang: (code) => {
      if (LANGS[code]) {
        profile.lang = code;
        saveProfile();
        window.dispatchEvent(new CustomEvent("ync:langchange", { detail: code }));
      }
    },
    addReward: (coins = 0, xp = 0) => {
      profile.coins += coins;
      profile.xp += xp;
      saveProfile();
      window.dispatchEvent(new CustomEvent("ync:profilechange", { detail: profile }));
    },
    recordScore: (gameId, score) => {
      const prev = profile.bestScores[gameId] || 0;
      if (score > prev) profile.bestScores[gameId] = score;
      const earnedCoins = Math.max(5, Math.floor(score / 15));
      const earnedXp = Math.max(10, Math.floor(score / 5));
      profile.coins += earnedCoins;
      profile.xp += earnedXp;
      saveProfile();
      window.dispatchEvent(new CustomEvent("ync:profilechange", { detail: profile }));
      return { isNewBest: score > prev, earnedCoins, earnedXp };
    },
    getLevel: () => Math.floor(profile.xp / 500) + 1,
    claimDaily: () => {
      const today = new Date().toISOString().slice(0, 10);
      if (profile.lastDaily === today) return false;
      profile.lastDaily = today;
      profile.coins += 100;
      profile.xp += 120;
      saveProfile();
      beep(780, 0.14, "triangle", 0.1);
      window.dispatchEvent(new CustomEvent("ync:profilechange", { detail: profile }));
      return true;
    },
    canClaimDaily: () => profile.lastDaily !== new Date().toISOString().slice(0, 10),
    getInviteUrl: () => `${window.location.origin}/index.html?ref=${profile.playerId}`,
    toggleSound: () => {
      profile.sound = !profile.sound;
      saveProfile();
      return profile.sound;
    },
    beep,
    triggerRewardedAd: (onComplete) => {
      // Adsterra Social Bar / Direct Link or Rewarded Overlay hook
      const overlay = document.createElement("div");
      overlay.style.cssText = "position:fixed;inset:0;background:rgba(2,6,23,0.88);backdrop-filter:blur(8px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;";
      overlay.innerHTML = `
        <div style="max-width:400px;width:100%;background:#0f172a;border:1px solid #38bdf8;border-radius:18px;padding:22px;text-align:center;color:#f8fafc;font-family:system-ui,sans-serif;">
          <div style="font-weight:900;font-size:1.1rem;color:#38bdf8;margin-bottom:8px;">YEDALIUS NEXUSCORE REWARD</div>
          <p id="yncAdTimer" style="color:#94a3b8;font-size:0.92rem;margin-bottom:16px;">Sponsor ödülü hazırlanıyor... (3)</p>
          <div id="yncAdSlot" style="min-height:90px;background:#070b14;border:1px dashed #334155;border-radius:12px;display:flex;align-items:center;justify-content:center;color:#64748b;font-size:0.8rem;margin-bottom:16px;">Adsterra Sponsor Alanı</div>
          <button id="yncAdDoneBtn" disabled style="width:100%;padding:11px;border-radius:10px;border:none;background:#1e293b;color:#64748b;font-weight:800;cursor:not-allowed;">Ödülü Al (+150)</button>
        </div>
      `;
      document.body.appendChild(overlay);
      let sec = 3;
      const iv = setInterval(() => {
        sec--;
        const tEl = document.getElementById("yncAdTimer");
        const bEl = document.getElementById("yncAdDoneBtn");
        if (sec > 0 && tEl) {
          tEl.textContent = `Sponsor ödülü hazırlanıyor... (${sec})`;
        } else {
          clearInterval(iv);
          if (tEl) tEl.textContent = "Ödül hazır!";
          if (bEl) {
            bEl.disabled = false;
            bEl.style.background = "linear-gradient(135deg,#f59e0b,#d97706)";
            bEl.style.color = "#070b14";
            bEl.style.cursor = "pointer";
            bEl.onclick = () => {
              profile.coins += 150;
              profile.xp += 100;
              saveProfile();
              beep(880, 0.16, "triangle", 0.12);
              window.dispatchEvent(new CustomEvent("ync:profilechange", { detail: profile }));
              overlay.remove();
              if (typeof onComplete === "function") onComplete();
            };
          }
        }
      }, 1000);
    },
    renderLangSelect: (selectEl) => {
      if (!selectEl) return;
      selectEl.innerHTML = Object.entries(LANGS)
        .map(([code, obj]) => `<option value="${code}" ${code === profile.lang ? "selected" : ""}>${obj.name}</option>`)
        .join("");
      selectEl.onchange = (e) => window.NexusCore.setLang(e.target.value);
    }
  };
})();
