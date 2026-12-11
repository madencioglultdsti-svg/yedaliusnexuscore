/* NexusCore v2 — ortak profil, dil, ses ve skor motoru. Tüm oyunlar bu dosyayı yükler. */
(function () {
  "use strict";

  /* ---------- Diller (n=dil adı) ---------- */
  const K = ["n","profile","score","best","newGame","undo","name","save","close","gold","wins","level"];
  const R = {
    tr:["Türkçe","Kartım","Skor","Rekor","Yeni Oyun","Geri Al","Oyuncu Adı","Kaydet","Kapat","Altın","Galibiyet","Seviye"],
    en:["English","Card","Score","Best","New Game","Undo","Player Name","Save","Close","Gold","Wins","Level"],
    de:["Deutsch","Karte","Punkte","Rekord","Neues Spiel","Zurück","Spielername","Speichern","Schließen","Gold","Siege","Level"],
    fr:["Français","Carte","Score","Record","Nouvelle partie","Annuler","Nom du joueur","Enregistrer","Fermer","Or","Victoires","Niveau"],
    es:["Español","Tarjeta","Puntos","Récord","Nuevo juego","Deshacer","Nombre","Guardar","Cerrar","Oro","Victorias","Nivel"],
    it:["Italiano","Scheda","Punti","Record","Nuova partita","Annulla","Nome giocatore","Salva","Chiudi","Oro","Vittorie","Livello"],
    ru:["Русский","Карта","Счёт","Рекорд","Новая игра","Отмена","Имя игрока","Сохранить","Закрыть","Золото","Победы","Уровень"],
    ar:["العربية","بطاقتي","النتيجة","الأفضل","لعبة جديدة","تراجع","اسم اللاعب","حفظ","إغلاق","ذهب","انتصارات","المستوى"],
    pt:["Português","Cartão","Pontos","Recorde","Novo jogo","Desfazer","Nome do jogador","Salvar","Fechar","Ouro","Vitórias","Nível"],
    ja:["日本語","カード","スコア","ベスト","新規ゲーム","戻す","プレイヤー名","保存","閉じる","ゴールド","勝利","レベル"],
    ko:["한국어","카드","점수","최고기록","새 게임","실행 취소","플레이어 이름","저장","닫기","골드","승리","레벨"],
    zh:["中文","名片","得分","最高分","新游戏","撤销","玩家名称","保存","关闭","金币","胜场","等级"],
    hi:["हिन्दी","कार्ड","स्कोर","सर्वश्रेष्ठ","नया खेल","पूर्ववत","खिलाड़ी का नाम","सेव करें","बंद करें","सोना","जीत","स्तर"],
    id:["Bahasa Indonesia","Kartu","Skor","Terbaik","Game Baru","Urungkan","Nama Pemain","Simpan","Tutup","Emas","Menang","Level"]
  };
  const LANGS = {};
  Object.keys(R).forEach(c => { LANGS[c] = {}; K.forEach((k, i) => { LANGS[c][k] = R[c][i]; }); });

  /* ---------- Eski tarayıcılar için canvas roundRect yaması ---------- */
  if (window.CanvasRenderingContext2D && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      r = Math.max(0, Math.min(Array.isArray(r) ? r[0] : (r || 0), w / 2, h / 2));
      this.moveTo(x + r, y);
      this.arcTo(x + w, y, x + w, y + h, r);
      this.arcTo(x + w, y + h, x, y + h, r);
      this.arcTo(x, y + h, x, y, r);
      this.arcTo(x, y, x + w, y, r);
      this.closePath();
    };
  }

  /* ---------- Depolama: portalla ORTAK profil ---------- */
  const PKEY = "ync_arcade_profile_v1", LKEY = "ync_lang";
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (_) {} }
  };
  function load() {
    let p = {};
    try { p = JSON.parse(store.get(PKEY) || "{}") || {}; } catch (_) { p = {}; }
    p.name = p.name || "Oyuncu";
    p.gold = Number(p.gold) || 0;
    p.wins = Number(p.wins) || 0;
    p.xp = Number(p.xp) || 0;
    p.bestScores = p.bestScores || {};
    p.lastDaily = p.lastDaily || "";
    p.playerId = p.playerId || "YN-" + Math.random().toString(36).slice(2, 7).toUpperCase();
    return p;
  }
  function save(p) { store.set(PKEY, JSON.stringify(p)); }
  function emit(name, detail) { window.dispatchEvent(new CustomEvent(name, { detail })); }

  /* ---------- Dil (portalla ortak) ---------- */
  let lang = (function () {
    const s = store.get(LKEY);
    if (s && LANGS[s]) return s;
    const n = (navigator.language || "en").slice(0, 2).toLowerCase();
    return LANGS[n] ? n : "en";
  })();
  function applyDir() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }
  applyDir();
  const t = key => (LANGS[lang] && LANGS[lang][key]) || LANGS.en[key] || key;

  /* ---------- Ses ---------- */
  let soundOn = store.get("ync_sound") !== "0", audioCtx = null;
  function beep(freq = 520, dur = 0.08, type = "sine", vol = 0.08) {
    if (!soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, audioCtx.currentTime);
      g.gain.setValueAtTime(vol, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
      o.connect(g); g.connect(audioCtx.destination);
      o.start(); o.stop(audioCtx.currentTime + dur);
    } catch (_) {}
  }

  /* ---------- Davet bonusu (bu sayfa motoru yüklüyse çalışır) ---------- */
  try {
    const ref = new URLSearchParams(location.search).get("ref");
    const p0 = load();
    if (ref && ref !== p0.playerId && !store.get("ync_ref_used")) {
      store.set("ync_ref_used", ref);
      p0.gold += 200;
      save(p0);
    }
  } catch (_) {}

  /* ---------- Genel API ---------- */
  const lastAward = {};
  const api = {
    LANGS,
    t,
    getProfile: () => load(),
    getLevel: () => Math.floor(load().xp / 200) + 1,
    getPlayerCardData() {
      const p = load();
      return { name: p.name, gold: p.gold, wins: p.wins, xp: p.xp, level: Math.floor(p.xp / 200) + 1, playerId: p.playerId };
    },
    showPlayerCardModal(d) {
      d = d || api.getPlayerCardData();
      const old = document.getElementById("yncCard");
      if (old) old.remove();
      const mk = (tag, css, txt) => { const e = document.createElement(tag); e.style.cssText = css; if (txt != null) e.textContent = txt; return e; };
      const o = mk("div", "position:fixed;inset:0;background:rgba(2,6,17,.78);display:flex;align-items:center;justify-content:center;padding:16px;z-index:9999");
      o.id = "yncCard";
      const b = mk("div", "width:100%;max-width:340px;background:#0f172a;border:1px solid rgba(148,163,184,.3);border-radius:16px;padding:18px;display:flex;flex-direction:column;gap:12px;color:#f8fafc;font-family:system-ui,sans-serif");
      const inp = mk("input", "background:#090e1a;color:#f8fafc;border:1px solid rgba(148,163,184,.3);border-radius:10px;padding:8px 11px;font-weight:700");
      inp.maxLength = 20; inp.value = d.name;
      const row = mk("div", "display:flex;justify-content:flex-end;gap:8px");
      const btnCss = "padding:8px 14px;border-radius:10px;border:1px solid rgba(148,163,184,.3);background:#1e293b;color:#fff;font-weight:800;cursor:pointer";
      const bc = mk("button", btnCss, t("close"));
      const bs = mk("button", btnCss + ";background:linear-gradient(135deg,#22c55e,#15803d);color:#051309;border:none", t("save"));
      bc.onclick = () => o.remove();
      bs.onclick = () => {
        const p = load();
        p.name = inp.value.trim().slice(0, 20) || "Oyuncu";
        save(p); emit("ync:profilechange", p); o.remove();
      };
      o.onclick = e => { if (e.target === o) o.remove(); };
      row.append(bc, bs);
      b.append(
        mk("div", "font-size:1rem;font-weight:900", t("profile")),
        mk("label", "font-size:.8rem;color:#94a3b8", t("name")),
        inp,
        mk("div", "font-size:.85rem;color:#94a3b8", "🪙 " + t("gold") + ": " + d.gold + " · 🏆 " + t("wins") + ": " + d.wins + " · " + t("level") + ": " + d.level),
        row
      );
      o.appendChild(b);
      document.body.appendChild(o);
    },
    setLang(code) {
      if (!LANGS[code]) return;
      lang = code; store.set(LKEY, code); applyDir();
      emit("ync:langchange", code);
    },
    renderLangSelect(sel) {
      if (!sel) return;
      sel.innerHTML = Object.keys(LANGS).map(c => `<option value="${c}">${LANGS[c].n}</option>`).join("");
      sel.value = lang;
      sel.onchange = e => api.setLang(e.target.value);
    },
    /* Skor takibi: sadece rekoru günceller (eski sürümdeki sınırsız altın artışı kaldırıldı) */
    recordScore(gameId, score) {
      const p = load();
      const isNewBest = typeof score === "number" && score > (p.bestScores[gameId] || 0);
      if (isNewBest) { p.bestScores[gameId] = score; save(p); emit("ync:profilechange", p); }
      return { isNewBest };
    },
    /* Oyun sonu: kazanırsa +120 altın ve +1 galibiyet (aynı oyunda 15 sn içinde tekrar ödül verilmez) */
    recordMatchResult(gameId, won, score) {
      const p = load();
      if (typeof score === "number" && score > (p.bestScores[gameId] || 0)) p.bestScores[gameId] = score;
      let gold = 0;
      const now = Date.now();
      if (won) {
        if (now - (lastAward[gameId] || 0) > 15000) {
          lastAward[gameId] = now;
          gold = 120; p.gold += gold; p.wins += 1; p.xp += 50;
        }
      } else {
        p.xp += 10;
      }
      save(p); emit("ync:profilechange", p);
      return { gold };
    },
    addReward(gold = 0, xp = 0) {
      const p = load();
      p.gold += gold; p.xp += xp;
      save(p); emit("ync:profilechange", p);
    },
    canClaimDaily: () => load().lastDaily !== new Date().toLocaleDateString("en-CA"),
    claimDaily() {
      const p = load(), today = new Date().toLocaleDateString("en-CA");
      if (p.lastDaily === today) return false;
      p.lastDaily = today; p.gold += 100; p.xp += 100;
      save(p); beep(780, 0.14, "triangle", 0.1);
      emit("ync:profilechange", p);
      return true;
    },
    getInviteUrl: () => location.origin + location.pathname + "?ref=" + load().playerId,
    toggleSound() {
      soundOn = !soundOn; store.set("ync_sound", soundOn ? "1" : "0");
      return soundOn;
    },
    beep,
    /* Gerçek reklam bağlanmadan ödül VERİLMEZ. window.AD_HOOK.showRewarded(callback) tanımlanınca çalışır. */
    triggerRewardedAd(onComplete) {
      if (window.AD_HOOK && typeof window.AD_HOOK.showRewarded === "function") {
        window.AD_HOOK.showRewarded(function () {
          api.addReward(150, 100);
          if (typeof onComplete === "function") onComplete();
        });
        return true;
      }
      return false;
    }
  };
  window.NexusCore = api;
})();
