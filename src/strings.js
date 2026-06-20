/* =====================================================================
   strings.js — Lokalizasyon sözlüğü + i18n yardımcıları + tema + ortak UI
   Bölüm 9 (lokalizasyon) ve Bölüm 8 (görsel kimlik).
   ===================================================================== */

/* ---------- ARAYÜZ DİZELERİ (UI strings) ---------- */
const STRINGS = {
  tr: {
    title: "Galeri Gezgini",
    subtitle: "Arkas Sanat Merkezi'nde bir tur",
    start: "Başla",
    controls: "Hareket: WASD / Oklar  ·  İncele: E  ·  Dil: L",
    controls_touch: "Sol joystick ile gez  ·  İncele düğmesine bas  ·  TR/EN ile dil",
    credit: "Deniz Kaan Fener · CDM 100 · Arkas Sanat Merkezi",
    hud_visited: "Ziyaret",
    hud_time: "Süre",
    hud_score: "Puan",
    prompt_inspect: "İncele (E)",
    prompt_exit: "Turu bitir (E)",
    inspect_btn: "İncele",
    close: "Kapat",
    zoom_hint: "Yakınlaştır: tekerlek / çift tık · Sürükle: kaydır",
    exit_label: "Çıkış",
    curator_label: "Küratör",
    curator_intro: "Şu eseri bul:",
    curator_done: "Tüm küratör görevleri tamam — dilediğince gez ya da çıkışa git.",
    correct: "Doğru! +100",
    wrong_hint: "Bu o değil — ipucuna tekrar bak.",
    combo: "Seri",
    artist: "Sanatçı", movement: "Akım", period: "Dönem", medium: "Tür",
    end_title: "Tur tamamlandı",
    end_visited: "Ziyaret edilen eser",
    end_score: "Küratör puanı",
    end_time: "Süre",
    end_combo: "En yüksek seri",
    end_best: "En iyi puan",
    end_replay: "Tekrar oyna",
    end_blurb: "Arkas Sanat Merkezi, Lucien Arkas'ın koleksiyonunu şehre açan, Kordon'daki tarihi Fransız Konsolosluğu'nda yer alan ücretsiz bir sanat kurumudur.",
    lang_button: "TR",
  },
  en: {
    title: "Gallery Wanderer",
    subtitle: "A tour through Arkas Art Center",
    start: "Start",
    controls: "Move: WASD / Arrows  ·  Inspect: E  ·  Language: L",
    controls_touch: "Roam with the left joystick  ·  Tap Inspect  ·  TR/EN to switch language",
    credit: "Deniz Kaan Fener · CDM 100 · Arkas Art Center",
    hud_visited: "Visited",
    hud_time: "Time",
    hud_score: "Score",
    prompt_inspect: "Inspect (E)",
    prompt_exit: "Finish tour (E)",
    inspect_btn: "Inspect",
    close: "Close",
    zoom_hint: "Zoom: wheel / double-click · Drag: pan",
    exit_label: "Exit",
    curator_label: "Curator",
    curator_intro: "Find this work:",
    curator_done: "All curator tasks done — roam freely or head to the exit.",
    correct: "Correct! +100",
    wrong_hint: "Not this one — check the clue again.",
    combo: "Streak",
    artist: "Artist", movement: "Movement", period: "Period", medium: "Medium",
    end_title: "Tour complete",
    end_visited: "Works visited",
    end_score: "Curator score",
    end_time: "Time",
    end_combo: "Best streak",
    end_best: "Best score",
    end_replay: "Play again",
    end_blurb: "Arkas Art Center is a free art institution in the historic French Consulate on İzmir's Kordon, opening Lucien Arkas's collection to the city.",
    lang_button: "EN",
  }
};

/* ---------- i18n GLOBAL YARDIMCILARI ---------- */
let LANG = "tr";
try { LANG = localStorage.getItem("gg-lang") || "tr"; } catch (e) {}

function t(key) { return (STRINGS[LANG] && STRINGS[LANG][key]) || key; }
function tn(obj) { return (obj && (obj[LANG] != null ? obj[LANG] : obj.tr)) || ""; }

function setLang(l) {
  if (l !== "tr" && l !== "en") return;
  LANG = l;
  try { localStorage.setItem("gg-lang", l); } catch (e) {}
  document.documentElement.lang = l;
  // Aktif tüm sahnelere "dil değişti" sinyali → her sahne refreshTexts() ile tazeler
  if (typeof game !== "undefined" && game.scene) {
    game.scene.getScenes(true).forEach(function (s) { s.events.emit("langchange"); });
  }
}
function toggleLang() { setLang(LANG === "tr" ? "en" : "tr"); }

/* ---------- TEMA (Bölüm 8 paleti + tipografi) ---------- */
const THEME = {
  ink:      0x15120E,
  ink2:     0x211C16,
  paper:    0xF3EADB,
  paper2:   0xE7D9C2,
  gold:     0xBB8A2E,
  goldSoft: 0xD9B25A,
  teal:     0x26515A,
  rust:     0x9A4426,
  floor:    0xE9DCC4,
  // string hex (Phaser text color olarak)
  s: {
    ink:"#15120E", ink2:"#211C16", paper:"#F3EADB", paper2:"#E7D9C2",
    gold:"#BB8A2E", goldSoft:"#D9B25A", teal:"#26515A", rust:"#9A4426",
    muted:"#9A8F7C"
  },
  // font aileleri (yüklenmezse fallback)
  display: '"Fraunces", Georgia, serif',
  body:    '"Spectral", Georgia, serif',
  ui:      '"Archivo", system-ui, sans-serif',
};

/* ---------- ORTAK: placeholder doku (görsel yüklenemezse) ---------- */
// Bölüm 7 fallback kuralı: 4:5 oranlı altın çerçeveli düz doku üret.
const FAILED_ASSETS = new Set(); // BootScene loaderror bunu doldurur
function ensurePlaceholderTexture(scene, key) {
  const phKey = "_ph_" + key;
  if (scene.textures.exists(phKey)) return phKey;
  const w = 320, h = 400;
  const g = scene.add.graphics();
  g.fillStyle(THEME.ink2, 1); g.fillRect(0, 0, w, h);
  g.lineStyle(10, THEME.gold, 1); g.strokeRect(6, 6, w - 12, h - 12);
  g.lineStyle(2, THEME.goldSoft, 0.6); g.strokeRect(22, 22, w - 44, h - 44);
  g.generateTexture(phKey, w, h);
  g.destroy();
  return phKey;
}
// Gerçek doku varsa onu, yoksa placeholder anahtarını döndür
function textureKeyFor(scene, key) {
  if (scene.textures.exists(key) && !FAILED_ASSETS.has(key)) return key;
  return ensurePlaceholderTexture(scene, key);
}

/* ---------- ORTAK: "contain" mantığıyla çerçeveli görsel ---------- */
// Görseli (boxW x boxH) kutusuna en-boy koruyarak sığdırır; altın çerçeve + mat ekler.
function makeFramedArt(scene, x, y, assetKey, boxW, boxH, opts) {
  opts = opts || {};
  const border = opts.border != null ? opts.border : 5;
  const mat = opts.mat != null ? opts.mat : 6;
  const c = scene.add.container(x, y);

  // dış altın çerçeve
  const frame = scene.add.rectangle(0, 0, boxW, boxH, THEME.ink2, 1)
    .setStrokeStyle(border, THEME.gold, 1);
  c.add(frame);

  const innerW = boxW - 2 * (border + mat);
  const innerH = boxH - 2 * (border + mat);

  const key = textureKeyFor(scene, assetKey);
  const img = scene.add.image(0, 0, key);
  const src = scene.textures.get(key).getSourceImage();
  const sw = src.width || 800, sh = src.height || 954;
  const scale = Math.min(innerW / sw, innerH / sh);
  img.setDisplaySize(sw * scale, sh * scale);
  c.add(img);

  c.frameRect = frame;
  c.artImg = img;
  return c;
}

/* ---------- ORTAK: dil pili (her sahnede) ---------- */
// TR / EN segmentleri; aktif olan altın renkte. Sahne 'langchange' ile kendini tazeler.
function buildLangPill(scene, x, y) {
  const c = scene.add.container(x, y).setScrollFactor(0).setDepth(2000);
  const bg = scene.add.rectangle(0, 0, 92, 32, THEME.ink2, 0.92)
    .setStrokeStyle(1.5, THEME.gold, 1);
  const styleFor = { fontFamily: THEME.ui, fontSize: "15px", fontStyle: "700" };
  const tr = scene.add.text(-20, 0, "TR", styleFor).setOrigin(0.5).setInteractive({ useHandCursor: true });
  const sep = scene.add.text(0, -1, "/", { fontFamily: THEME.ui, fontSize: "14px", color: THEME.s.muted }).setOrigin(0.5);
  const en = scene.add.text(20, 0, "EN", styleFor).setOrigin(0.5).setInteractive({ useHandCursor: true });
  tr.on("pointerdown", function () { setLang("tr"); });
  en.on("pointerdown", function () { setLang("en"); });
  c.add([bg, tr, sep, en]);

  function upd() {
    tr.setColor(LANG === "tr" ? THEME.s.goldSoft : THEME.s.muted);
    en.setColor(LANG === "en" ? THEME.s.goldSoft : THEME.s.muted);
  }
  upd();
  scene.events.on("langchange", upd);
  scene.events.once("shutdown", function () { scene.events.off("langchange", upd); });
  return c;
}

/* ---------- ORTAK: zamanı mm:ss biçimine çevir ---------- */
function fmtTime(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
}
