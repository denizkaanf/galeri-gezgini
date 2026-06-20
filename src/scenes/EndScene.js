/* =====================================================================
   EndScene — tur özeti: süre, ziyaret, küratör puanı, en yüksek seri, tekrar
   ===================================================================== */
class EndScene extends Phaser.Scene {
  constructor() { super("EndScene"); }

  init(data) {
    this.payload = data || { timeMs: 0, visited: 0, total: 0, score: 0, maxCombo: 0, best: 0 };
  }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.i18n = [];
    const d = this.payload;

    // arka plan
    this.add.rectangle(W / 2, H / 2, W, H, THEME.ink);
    const bgKey = textureKeyFor(this, "bina");
    if (this.textures.exists(bgKey)) {
      const bg = this.add.image(W / 2, H / 2, bgKey);
      const src = this.textures.get(bgKey).getSourceImage();
      const cover = Math.max(W / src.width, H / src.height);
      bg.setDisplaySize(src.width * cover, src.height * cover).setAlpha(0.16);
    }
    this.add.rectangle(W / 2, H / 2, W - 48, H - 48).setStrokeStyle(1, THEME.goldSoft, 0.3);

    // panel
    const pw = 560, ph = 470, cx = W / 2, cy = H / 2;
    this.add.rectangle(cx, cy, pw, ph, THEME.ink2, 0.96).setStrokeStyle(2, THEME.gold, 1);
    this.add.rectangle(cx, cy - ph / 2 + 4, pw, 4, THEME.goldSoft, 1);

    let y = cy - ph / 2 + 52;
    const title = this.add.text(cx, y, "", {
      fontFamily: THEME.display, fontStyle: "italic", fontSize: "40px", color: THEME.s.goldSoft
    }).setOrigin(0.5);
    this.i18n.push({ obj: title, key: "end_title" });
    y += 64;

    // satırlar
    const rows = [
      { key: "end_time", val: () => fmtTime(d.timeMs) },
      { key: "end_visited", val: () => d.visited + " / " + d.total },
      { key: "end_score", val: () => String(d.score) },
      { key: "end_combo", val: () => "×" + d.maxCombo },
      { key: "end_best", val: () => String(d.best) },
    ];
    this.rowRefs = [];
    rows.forEach((r) => {
      const lbl = this.add.text(cx - pw / 2 + 50, y, "", {
        fontFamily: THEME.ui, fontSize: "13px", fontStyle: "600", color: THEME.s.gold
      }).setOrigin(0, 0.5);
      const val = this.add.text(cx + pw / 2 - 50, y, r.val(), {
        fontFamily: THEME.display, fontSize: "22px", color: THEME.s.paper
      }).setOrigin(1, 0.5);
      this.add.rectangle(cx, y + 22, pw - 100, 1, THEME.gold, 0.18);
      this.i18n.push({ obj: lbl, key: r.key });
      this.rowRefs.push(val);
      y += 50;
    });

    // küçük açıklama
    const blurb = this.add.text(cx, cy + ph / 2 - 92, "", {
      fontFamily: THEME.body, fontSize: "13px", color: THEME.s.muted,
      align: "center", wordWrap: { width: pw - 90 }, lineSpacing: 4
    }).setOrigin(0.5);
    this.i18n.push({ obj: blurb, key: "end_blurb" });

    // tekrar oyna düğmesi
    const by = cy + ph / 2 - 38;
    const btn = this.add.rectangle(cx, by, 220, 50, THEME.gold, 1)
      .setStrokeStyle(2, THEME.goldSoft, 1).setInteractive({ useHandCursor: true });
    const btnTx = this.add.text(cx, by, "", {
      fontFamily: THEME.ui, fontSize: "18px", fontStyle: "700", color: THEME.s.ink
    }).setOrigin(0.5);
    this.i18n.push({ obj: btnTx, key: "end_replay" });
    const replay = () => this.scene.start("GalleryScene");
    btn.on("pointerover", () => btn.setFillStyle(THEME.goldSoft));
    btn.on("pointerout", () => btn.setFillStyle(THEME.gold));
    btn.on("pointerdown", replay);
    this.input.keyboard.on("keydown-ENTER", replay);
    this.input.keyboard.on("keydown-SPACE", replay);
    this.input.keyboard.on("keydown-L", () => toggleLang());

    // dil pili
    buildLangPill(this, W - 74, 56);

    this.events.on("langchange", this.refreshTexts, this);
    this.events.once("shutdown", () => this.events.off("langchange", this.refreshTexts, this));
    this.refreshTexts();

    this.cameras.main.fadeIn(350, 21, 18, 14);
  }

  refreshTexts() {
    this.i18n.forEach((e) => e.obj.setText(t(e.key)));
  }
}
