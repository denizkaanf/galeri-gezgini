/* =====================================================================
   TitleScene — başlık, alt başlık, Başla, kontrol açıklaması, dil pili
   ===================================================================== */
class TitleScene extends Phaser.Scene {
  constructor() { super("TitleScene"); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.i18n = [];               // {obj, key} listesi → refreshTexts() doldurur
    const isTouch = this.sys.game.device.input.touch || ("ontouchstart" in window);

    // --- arka plan: bina cephesi, koyu örtü ---
    const bgKey = textureKeyFor(this, "bina");
    const bg = this.add.image(W / 2, H / 2, bgKey);
    const src = this.textures.get(bgKey).getSourceImage();
    const cover = Math.max(W / src.width, H / src.height);
    bg.setDisplaySize(src.width * cover, src.height * cover);
    this.add.rectangle(W / 2, H / 2, W, H, THEME.ink, 0.62);
    // üst ve alt vinyet bandı
    this.add.rectangle(W / 2, 0, W, 220, THEME.ink, 0.5).setOrigin(0.5, 0);
    this.add.rectangle(W / 2, H, W, 320, THEME.ink, 0.72).setOrigin(0.5, 1);

    // ince altın çerçeve (sunumdaki cover-frame'e selam)
    this.add.rectangle(W / 2, H / 2, W - 48, H - 48).setStrokeStyle(1, THEME.goldSoft, 0.35);

    // --- üst etiket ---
    const tag = this.add.text(64, 56, "CDM 100", {
      fontFamily: THEME.ui, fontSize: "13px", fontStyle: "700", color: THEME.s.goldSoft
    }).setOrigin(0, 0.5);
    this.add.rectangle(tag.x - 14, 56, 1, 1); // hizalama yardımcısı (görünmez)
    this.add.text(64 + tag.width + 16, 56, "İZMİR · KORDON", {
      fontFamily: THEME.ui, fontSize: "12px", color: "rgba(243,234,219,0.7)", letterSpacing: 2
    }).setOrigin(0, 0.5);

    // --- başlık + alt başlık ---
    const title = this.add.text(W / 2, H / 2 - 110, "", {
      fontFamily: THEME.display, fontSize: "84px", color: THEME.s.goldSoft, align: "center"
    }).setOrigin(0.5);
    const sub = this.add.text(W / 2, H / 2 - 38, "", {
      fontFamily: THEME.body, fontSize: "22px", color: THEME.s.paper, align: "center"
    }).setOrigin(0.5);
    this.i18n.push({ obj: title, key: "title" }, { obj: sub, key: "subtitle" });

    // --- Başla düğmesi ---
    const btnW = 240, btnH = 58, by = H / 2 + 56;
    const btnBg = this.add.rectangle(W / 2, by, btnW, btnH, THEME.gold, 1)
      .setStrokeStyle(2, THEME.goldSoft, 1)
      .setInteractive({ useHandCursor: true });
    const btnTx = this.add.text(W / 2, by, "", {
      fontFamily: THEME.ui, fontSize: "20px", fontStyle: "700", color: THEME.s.ink
    }).setOrigin(0.5);
    this.i18n.push({ obj: btnTx, key: "start" });

    const startGame = () => { this.scene.start("GalleryScene"); };
    btnBg.on("pointerover", () => btnBg.setFillStyle(THEME.goldSoft));
    btnBg.on("pointerout", () => btnBg.setFillStyle(THEME.gold));
    btnBg.on("pointerdown", startGame);

    // küçük nabız animasyonu
    this.tweens.add({ targets: [btnBg, btnTx], scale: { from: 1, to: 1.035 },
      duration: 1100, yoyo: true, repeat: -1, ease: "Sine.inOut" });

    // --- kontrol açıklaması ---
    const ctrl = this.add.text(W / 2, by + 64, "", {
      fontFamily: THEME.ui, fontSize: "14px", color: "rgba(243,234,219,0.75)", align: "center"
    }).setOrigin(0.5);
    this.i18n.push({ obj: ctrl, key: isTouch ? "controls_touch" : "controls" });

    // --- alt künye ---
    const credit = this.add.text(W / 2, H - 40, "", {
      fontFamily: THEME.ui, fontSize: "12px", color: "rgba(243,234,219,0.55)", align: "center"
    }).setOrigin(0.5);
    this.i18n.push({ obj: credit, key: "credit" });

    // --- dil pili (sağ üst) ---
    buildLangPill(this, W - 74, 56);

    // --- giriş: Enter/Space/klik = başla, L = dil ---
    this.input.keyboard.on("keydown-ENTER", startGame);
    this.input.keyboard.on("keydown-SPACE", startGame);
    this.input.keyboard.on("keydown-L", toggleLang);

    // --- dil değişiminde metinleri tazele ---
    this.events.on("langchange", this.refreshTexts, this);
    this.events.once("shutdown", () => this.events.off("langchange", this.refreshTexts, this));
    this.refreshTexts();
  }

  refreshTexts() {
    this.i18n.forEach((e) => e.obj.setText(t(e.key)));
  }
}
