/* =====================================================================
   GalleryScene — ANA OYUN  (3/4 perspektif, tarihi Arkas galerisi)
   Oda: yükseklikli arka duvar + perspektifli parke zemin + kaideler/vitrinler.
   Ziyaretçi avatarı + gezinen NPC'ler (y-sıralı). Tam ekran lightbox.
   ===================================================================== */
const SPEED = 168;
const NPC_SPEED = 72;
const INTERACT_DIST = 116;
const EXIT_DIST = 84;

class GalleryScene extends Phaser.Scene {
  constructor() { super("GalleryScene"); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    this.FLOOR = LEVEL.floorLine;
    this.isTouch = this.sys.game.device.input.touch || ("ontouchstart" in window);

    // --- durum sıfırla (tekrar oyna için) ---
    PAINTINGS.forEach((p) => { p.visited = false; });
    this.score = 0; this.combo = 0; this.maxCombo = 0;
    this.tasksCompleted = 0; this.visitedCount = 0; this.curatorDone = false;
    this.cardOpen = false; this.cardPainting = null; this.card = null; this.lb = null;
    this.nearby = null; this.nearExit = false; this.activeTask = null;
    this._ended = false; this._ending = false;
    this.startTime = performance.now();
    this.total = LEVEL.paintings.length;
    this._moveVec = new Phaser.Math.Vector2(0, 0);

    this.solids = [];
    this.paintings = [];
    this.npcs = [];

    this.buildTextures();
    this.buildRoom();
    this.buildExit();
    this.buildPaintings();
    this.buildPlayer();
    this.buildNPCs();
    this.buildAtmosphere();

    this.physics.add.collider(this.player, this.solids);

    this.buildPrompt();
    this.buildHUD();
    if (this.isTouch) this.buildMobileControls();
    this.buildLightboxInput();

    this.buildTaskQueue();
    this.newCuratorTask();

    // klavye
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({ up: "W", down: "S", left: "A", right: "D" });
    this.input.keyboard.addCapture(["SPACE", "UP", "DOWN", "LEFT", "RIGHT"]);
    this.input.keyboard.on("keydown-E", () => this.tryInspect());
    this.input.keyboard.on("keydown-SPACE", () => this.tryInspect());
    this.input.keyboard.on("keydown-ESC", () => { if (this.cardOpen) this.closeCard(); });
    this.input.keyboard.on("keydown-L", () => toggleLang());

    this.events.on("langchange", this.refreshTexts, this);
    this.events.once("shutdown", () => {
      this.events.off("langchange", this.refreshTexts, this);
      this.input.off("wheel"); this.input.off("pointerdown"); this.input.off("pointermove");
      this.input.off("pointerup"); this.input.off("pointerupoutside");
    });

    this.refreshTexts();
    this.cameras.main.fadeIn(380, 21, 18, 14);
  }

  /* ============================================================
     DOKULAR — bir kez üretilir (update'te yeniden çizim yok)
     ============================================================ */
  buildTextures() {
    const W = LEVEL.world.w, FL = this.FLOOR;
    const lerp = (a, b, t) => Phaser.Display.Color.Interpolate.ColorWithColor(
      Phaser.Display.Color.IntegerToColor(a), Phaser.Display.Color.IntegerToColor(b), 100, Math.round(t * 100));
    const hex = (c) => Phaser.Display.Color.GetColor(c.r, c.g, c.b);

    // --- gg_soft: yumuşak radyal (her glow/gölge/havuz için) ---
    if (!this.textures.exists("gg_soft")) {
      const g = this.make.graphics({ add: false });
      for (let i = 28; i >= 1; i--) { g.fillStyle(0xffffff, 0.045); g.fillCircle(64, 64, 64 * (i / 28)); }
      g.generateTexture("gg_soft", 128, 128); g.destroy();
    }

    // --- gg_floor: perspektif parke (1280 x (800-FL)) ---
    if (!this.textures.exists("gg_floor")) {
      const fh = LEVEL.world.h - FL;
      const g = this.make.graphics({ add: false });
      // taban + dikey grade (uzak/üst koyu, yakın/alt aydınlık)
      for (let i = 0; i < 60; i++) {
        const t = i / 59;
        const c = lerp(0xE9DCC4, 0xF1E6D2, t); // alta doğru hafif açılır
        g.fillStyle(hex(c), 1); g.fillRect(0, Math.floor(t * fh), W, Math.ceil(fh / 60) + 1);
      }
      // arka kenar gölgesi (duvar dibi)
      for (let i = 0; i < 40; i++) { g.fillStyle(0x15120E, 0.10 * (1 - i / 40)); g.fillRect(0, i, W, 1); }
      // yakınlaşan dikey ek yerleri (perspektif)
      for (let x0 = 40; x0 <= W - 40; x0 += 58) {
        g.lineStyle(1, 0xBB8A2E, 0.06);
        g.beginPath(); g.moveTo(x0, 0); g.lineTo(x0 + (x0 - 640) * 0.95, fh); g.strokePath();
      }
      // büyüyen yatay tahta sıraları
      let y = 6, gap = 20;
      while (y < fh) {
        g.lineStyle(1, 0x15120E, 0.06); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.strokePath();
        g.lineStyle(1, 0xD9B25A, 0.05); g.beginPath(); g.moveTo(0, y - 1); g.lineTo(W, y - 1); g.strokePath();
        gap *= 1.17; y += gap;
      }
      g.generateTexture("gg_floor", W, fh); g.destroy();
    }

    // --- gg_wall: krem taş arka duvar yüzü (1280 x FL'ye kadar) ---
    if (!this.textures.exists("gg_wall")) {
      const wh = FL - LEVEL.hud; // 252
      const g = this.make.graphics({ add: false });
      // dikey gradyan (üst aydınlık → dip ambient occlusion)
      for (let i = 0; i < wh; i++) {
        const t = i / wh; const c = lerp(0xF3EADB, 0xE7D9C2, t);
        g.fillStyle(hex(c), 1); g.fillRect(0, i, W, 1);
      }
      // taş benekleri
      for (let i = 0; i < 120; i++) {
        const rx = Phaser.Math.Between(0, W), ry = Phaser.Math.Between(0, wh);
        g.fillStyle(i % 2 ? 0xE7D9C2 : 0x15120E, Phaser.Math.FloatBetween(0.02, 0.05));
        g.fillEllipse(rx, ry, Phaser.Math.Between(20, 80), Phaser.Math.Between(12, 36));
      }
      // ashlar derzleri
      for (let x = 0; x <= W; x += 150) { g.lineStyle(1, 0x15120E, 0.04); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, wh); g.strokePath(); }
      for (let yy = 26; yy < wh; yy += 50) { g.lineStyle(1, 0x15120E, 0.03); g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.strokePath(); }
      // KORNİŞ (üst)
      g.fillStyle(0xBB8A2E, 0.5); g.fillRect(0, 6, W, 6);
      g.fillStyle(0xE7D9C2, 1); g.fillRect(0, 12, W, 10);
      g.fillStyle(0x15120E, 0.18); g.fillRect(0, 22, W, 2);
      // DADO / LAMBRİ (alt üçte bir)  — chair rail ~ wh-72
      const rail = wh - 72;
      g.fillStyle(hex(lerp(0xE7D9C2, 0x15120E, 0.05)), 1); g.fillRect(0, rail, W, 72);
      g.fillStyle(0xD9B25A, 1); g.fillRect(0, rail, W, 3); // chair rail
      // lambri panelleri
      for (let x = 30; x < W - 30; x += 170) {
        g.lineStyle(2, 0x15120E, 0.08); g.strokeRect(x, rail + 14, 140, 40);
        g.lineStyle(1, 0xD9B25A, 0.10); g.beginPath(); g.moveTo(x, rail + 14); g.lineTo(x + 140, rail + 14); g.strokePath();
      }
      // süpürgelik gölgesi
      g.fillStyle(0x15120E, 0.10); g.fillRect(0, wh - 6, W, 6);
      g.generateTexture("gg_wall", W, wh); g.destroy();
    }

    // --- gg_frame_*: süslü altın çerçeve gövdesi (2 boyut) ---
    const mkFrame = (key, w, h) => {
      if (this.textures.exists(key)) return;
      const g = this.make.graphics({ add: false });
      g.fillStyle(0x211C16, 1); g.fillRect(0, 0, w, h);
      g.lineStyle(7, 0xBB8A2E, 1); g.strokeRect(4, 4, w - 8, h - 8);
      g.lineStyle(2, 0x15120E, 0.6); g.strokeRect(9, 9, w - 18, h - 18);
      g.lineStyle(3, 0xD9B25A, 1); g.strokeRect(12, 12, w - 24, h - 24);
      g.generateTexture(key, w, h); g.destroy();
    };
    mkFrame("gg_frame_back", 100, 150);
    mkFrame("gg_frame_floor", 86, 116);
  }

  /* ============================================================
     ODA — zemin + arka duvar + yan kanatlar + çarpışma
     ============================================================ */
  buildRoom() {
    const W = LEVEL.world.w, H = LEVEL.world.h, FL = this.FLOOR, hud = LEVEL.hud;

    this.add.rectangle(W / 2, H / 2, W, H, THEME.ink).setDepth(-1);
    this.add.image(0, FL, "gg_floor").setOrigin(0, 0).setDepth(0);
    this.add.image(0, hud, "gg_wall").setOrigin(0, 0).setDepth(1);

    // merkezi zemin parlaması
    this.add.image(640, FL + 270, "gg_soft").setTint(THEME.goldSoft)
      .setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.05).setScale(7, 3.4).setDepth(0.65);

    // yan kanat duvarları (dekoratif, 3/4 kutusunu çerçeveler)
    const wing = this.add.graphics().setDepth(1);
    const wcL = Phaser.Display.Color.Interpolate.ColorWithColor(
      Phaser.Display.Color.IntegerToColor(0xE7D9C2), Phaser.Display.Color.IntegerToColor(0x15120E), 100, 18);
    const wingColor = Phaser.Display.Color.GetColor(wcL.r, wcL.g, wcL.b);
    wing.fillStyle(wingColor, 1);
    wing.fillPoints([{ x: 0, y: hud }, { x: 110, y: 120 }, { x: 110, y: FL }, { x: 0, y: FL }], true);
    wing.fillPoints([{ x: W, y: hud }, { x: W - 110, y: 120 }, { x: W - 110, y: FL }, { x: W, y: FL }], true);
    wing.lineStyle(2, 0xD9B25A, 0.15);
    wing.beginPath(); wing.moveTo(110, 120); wing.lineTo(110, FL); wing.strokePath();
    wing.beginPath(); wing.moveTo(W - 110, 120); wing.lineTo(W - 110, FL); wing.strokePath();

    // sol kanatta kemerli pencere (ışık kaynağı)
    const win = this.add.graphics().setDepth(1.05);
    win.fillStyle(0x26515A, 0.5); win.fillRoundedRect(24, 120, 60, 120, { tl: 28, tr: 28, bl: 4, br: 4 });
    win.lineStyle(3, 0xD9B25A, 0.6); win.strokeRoundedRect(24, 120, 60, 120, { tl: 28, tr: 28, bl: 4, br: 4 });
    win.lineStyle(2, 0xD9B25A, 0.5);
    win.beginPath(); win.moveTo(54, 122); win.lineTo(54, 238); win.strokePath();
    win.beginPath(); win.moveTo(26, 170); win.lineTo(82, 170); win.strokePath();

    // ÇARPIŞMA: duvar tabanı (tüm genişlik) — oyuncu zeminde kalır, duvara giremez
    const base = this.add.rectangle(W / 2, FL + 4, W, 16, 0x000000, 0);
    this.physics.add.existing(base, true); this.solids.push(base);
  }

  /* ============================================================
     ÇIKIŞ — zemin alt-sağ işaretli eşik
     ============================================================ */
  buildExit() {
    const ex = LEVEL.exit;
    this.add.ellipse(ex.x, ex.y + 6, 120, 40, THEME.teal, 0.18).setDepth(0.7);
    this.add.ellipse(ex.x, ex.y + 6, 120, 40).setStrokeStyle(2, THEME.goldSoft, 0.5).setDepth(0.72);
    // tabela direği
    const sign = this.add.container(ex.x, ex.y - 56).setDepth(7);
    sign.add(this.add.rectangle(0, 30, 4, 56, THEME.ink2, 1));
    sign.add(this.add.rectangle(0, 0, 70, 30, THEME.teal, 1).setStrokeStyle(2, THEME.goldSoft, 1));
    this.exitLabel = this.add.text(ex.x, ex.y - 56, "", {
      fontFamily: THEME.ui, fontSize: "13px", fontStyle: "700", color: THEME.s.goldSoft
    }).setOrigin(0.5).setDepth(8);
  }

  /* ============================================================
     ESERLER — arka duvar (asılı) + zemin kaideleri + vitrinler
     ============================================================ */
  buildPaintings() {
    LEVEL.paintings.forEach((slot) => {
      const data = PAINTING_BY_ID[slot.id];
      if (!data) return;
      if (slot.place === "back") this.buildWallWork(slot, data);
      else this.buildFloorWork(slot, data);
    });
  }

  // çerçeve içeriğini (mat + contain-fit görsel) bir container'a yerleştir
  _frameInto(container, key, frameKey, w, h) {
    container.add(this.add.image(0, 0, frameKey));
    // mat
    container.add(this.add.rectangle(0, 0, w - 26, h - 26, THEME.paper, 1));
    container.add(this.add.rectangle(0, 0, w - 26, h - 26).setStrokeStyle(1, THEME.ink, 0.25));
    // görsel (contain)
    const tk = textureKeyFor(this, key);
    const img = this.add.image(0, 0, tk);
    const src = this.textures.get(tk).getSourceImage();
    const iw = src.width || 800, ih = src.height || 954;
    const innerW = w - 34, innerH = h - 34;
    const s = Math.min(innerW / iw, innerH / ih);
    img.setDisplaySize(iw * s, ih * s);
    container.add(img);
    // köşe rozetleri
    [[-w / 2 + 5, -h / 2 + 5], [w / 2 - 5, -h / 2 + 5], [-w / 2 + 5, h / 2 - 5], [w / 2 - 5, h / 2 - 5]]
      .forEach(([dx, dy]) => container.add(this.add.rectangle(dx, dy, 8, 8, THEME.goldSoft, 1).setAngle(45)));
    return img;
  }

  buildWallWork(slot, data) {
    const x = slot.x, y = slot.y, w = 100, h = 150;
    const FL = this.FLOOR;

    // drop shadow
    this.add.image(x + 5, y + 8, "gg_soft").setTint(0x000000).setAlpha(0.18).setScale(1.0, 1.25).setDepth(4.9);
    // picture-light konisi (eser üstünde yumuşak ışık)
    this.add.image(x, y + 18, "gg_soft").setTint(THEME.goldSoft).setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.10).setScale(1.3, 1.7).setDepth(4.5);
    // zemin ışık havuzu (imza)
    this.add.image(x, FL + 30, "gg_soft").setTint(THEME.goldSoft).setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.12).setScale(1.5, 0.55).setDepth(0.8);
    // pirinç lamba
    this.add.rectangle(x, y - h / 2 - 8, 18, 6, THEME.goldSoft, 1).setStrokeStyle(1, THEME.gold, 1).setDepth(6.2);

    // glow (yaklaşınca)
    const glow = this.add.image(x, y, "gg_soft").setTint(THEME.goldSoft).setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0).setScale(1.4, 1.9).setDepth(4.98);

    // çerçeve
    const frame = this.add.container(x, y).setDepth(5);
    this._frameInto(frame, data.id, "gg_frame_back", w, h);

    // plaket
    const plaque = this.makePlaque(x + w / 2 + 22, y + h / 2 - 4, data, 6);

    // çarpışma yok (duvar yüzü); yaklaşım noktası zeminde
    this.paintings.push({
      data, x, y, w, h, glow, frame, plaque, place: "back",
      ax: x, ay: FL + 44, promptX: x, promptY: y + h / 2 + 16, baseAlpha: 0.12, cone: null,
    });
  }

  buildFloorWork(slot, data) {
    const x = slot.x, y = slot.y, w = 86, h = 116;
    const isVitrine = slot.place === "vitrine";
    const baseY = y + h / 2 + 52;

    // zemin ışık havuzu (statik, düşük derinlik)
    this.add.image(x, baseY - 6, "gg_soft").setTint(THEME.goldSoft).setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.10).setScale(1.4, 0.5).setDepth(0.8);

    // dinamik container (y-sıralı): gölge + kaide + çerçeve/pano + cam + plaket
    const cont = this.add.container(0, 0);
    cont.add(this.add.image(x, baseY, "gg_soft").setTint(0x000000).setAlpha(0.20).setScale(1.1, 0.4)); // gölge

    // kaide (plinth) — perspektif gövde
    const plY = y + h / 2;
    const pl = this.add.graphics();
    pl.fillStyle(0x211C16, 1);
    pl.fillPoints([{ x: x - 40, y: plY }, { x: x + 40, y: plY }, { x: x + 50, y: baseY + 8 }, { x: x - 50, y: baseY + 8 }], true);
    pl.fillStyle(0xD9B25A, 0.12);
    pl.fillRect(x - 40, plY, 80, 4);
    cont.add(pl);

    // glow
    const glow = this.add.image(x, y, "gg_soft").setTint(THEME.goldSoft).setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0).setScale(1.25, 1.6);
    cont.add(glow);

    // çerçeveli pano
    const frame = this.add.container(x, y);
    const img = this._frameInto(frame, data.id, "gg_frame_floor", w, h);
    cont.add(frame);

    // vitrin camı parıltısı
    if (isVitrine) {
      cont.add(this.add.rectangle(x, y, w - 26, h - 26, 0xffffff, 0.06));
      cont.add(this.add.ellipse(x - 12, y - 26, 30, 50, 0xffffff, 0.10).setAngle(25));
    }

    // plaket (kaide önünde)
    const plaque = this.makePlaque(x, baseY + 22, data, 0, true);
    cont.add(plaque.container);

    // çarpışma ayağı
    const foot = this.add.rectangle(x, baseY - 2, 96, 34, 0x000000, 0);
    this.physics.add.existing(foot, true); this.solids.push(foot);

    this.paintings.push({
      data, x, y, w, h, glow, frame, plaque, place: slot.place, container: cont,
      sortY: baseY, ax: x, ay: baseY - 10, promptX: x, promptY: y - h / 2 - 16, baseAlpha: 0,
    });
  }

  // müze plaketi: sanatçı + dönem (+ ziyaret ✓). centered=true → metin ortalı
  makePlaque(x, y, data, depth, centered) {
    const c = this.add.container(x, y);
    if (depth) c.setDepth(depth);
    const bg = this.add.rectangle(0, 0, 92, 34, THEME.paper2, 1).setStrokeStyle(1, THEME.gold, 0.9);
    const align = centered ? 0.5 : 0;
    const tx = centered ? 0 : -40;
    const a = this.add.text(tx, -7, "", { fontFamily: THEME.ui, fontSize: "9px", fontStyle: "700", color: THEME.s.goldSoft, align: centered ? "center" : "left", wordWrap: { width: 84 } }).setOrigin(align, 0.5);
    const p = this.add.text(tx, 8, "", { fontFamily: THEME.ui, fontSize: "8px", color: THEME.s.ink }).setOrigin(align, 0.5);
    const check = this.add.container(40, -10).setVisible(false);
    check.add(this.add.circle(0, 0, 9, THEME.gold, 1).setStrokeStyle(1.5, THEME.goldSoft, 1));
    check.add(this.add.text(0, 0, "✓", { fontFamily: THEME.ui, fontSize: "11px", fontStyle: "700", color: THEME.s.ink }).setOrigin(0.5));
    c.add([bg, a, p, check]);
    return { container: c, artist: a, period: p, check };
  }

  /* ============================================================
     OYUNCU — zarif vektör ziyaretçi
     ============================================================ */
  makeVisitorTexture(key, coat, scarf, head) {
    if (this.textures.exists(key)) return;
    const W = 44, H = 64, g = this.make.graphics({ add: false });
    const shadeC = Phaser.Display.Color.Interpolate.ColorWithColor(
      Phaser.Display.Color.IntegerToColor(coat), Phaser.Display.Color.IntegerToColor(0x15120E), 100, 22);
    const shade = Phaser.Display.Color.GetColor(shadeC.r, shadeC.g, shadeC.b);
    // palto (A-line)
    g.fillStyle(coat, 1);
    g.fillPoints([{ x: 22, y: 22 }, { x: 33, y: 26 }, { x: 37, y: 62 }, { x: 7, y: 62 }, { x: 11, y: 26 }], true);
    g.fillStyle(shade, 1); // sağ gölge bandı (3/4 form)
    g.fillPoints([{ x: 22, y: 22 }, { x: 33, y: 26 }, { x: 37, y: 62 }, { x: 22, y: 62 }], true);
    g.lineStyle(2, 0x15120E, 0.25);
    g.strokePoints([{ x: 22, y: 22 }, { x: 33, y: 26 }, { x: 37, y: 62 }, { x: 7, y: 62 }, { x: 11, y: 26 }], true, true);
    // atkı
    g.fillStyle(scarf, 1); g.fillRect(15, 23, 14, 5);
    // baş
    g.fillStyle(head, 1); g.fillCircle(22, 15, 8);
    g.lineStyle(2, 0x15120E, 0.22); g.strokeCircle(22, 15, 8);
    // saç
    g.fillStyle(0x2e2418, 1); g.slice(22, 14, 9, Phaser.Math.DegToRad(180), Phaser.Math.DegToRad(360), true); g.fillPath();
    g.generateTexture(key, W, H); g.destroy();
  }

  buildPlayer() {
    this.makeVisitorTexture("gg_player", THEME.teal, THEME.gold, THEME.paper2);
    const p = LEVEL.player;
    this.playerShadow = this.add.image(p.x, p.y, "gg_soft").setTint(0x000000).setAlpha(0.22).setScale(0.42, 0.16).setDepth(2);
    // oyuncu bulucu halka (NPC'lerden ayırt etmek için)
    this.playerRing = this.add.ellipse(p.x, p.y, 34, 13).setStrokeStyle(2, THEME.goldSoft, 0.55).setDepth(2.2);
    this.player = this.physics.add.image(p.x, p.y, "gg_player").setScale(0.74);
    this.player.body.setSize(22, 14); this.player.body.setOffset(11, 48);
    this.player.setCollideWorldBounds(true);
    this._facing = 1;
  }

  /* ============================================================
     NPC ZİYARETÇİLER — gez / yaklaş / seyret
     ============================================================ */
  buildNPCs() {
    const variants = [
      { key: "gg_npc0", coat: THEME.rust, scarf: THEME.goldSoft, head: THEME.paper2 },
      { key: "gg_npc1", coat: THEME.ink2, scarf: THEME.gold, head: THEME.paper2 },
      { key: "gg_npc2", coat: 0x4a5d4a, scarf: THEME.paper2, head: THEME.paper2 },
    ];
    const spawns = [{ x: 640, y: 470 }, { x: 380, y: 700 }, { x: 940, y: 690 }];
    this.npcGroup = this.physics.add.group();
    variants.forEach((v, i) => {
      this.makeVisitorTexture(v.key, v.coat, v.scarf, v.head);
      const s = spawns[i];
      const npc = this.physics.add.image(s.x, s.y, v.key).setScale(0.66);
      npc.body.setSize(22, 14); npc.body.setOffset(11, 48);
      npc.setCollideWorldBounds(true);
      const shadow = this.add.image(s.x, s.y, "gg_soft").setTint(0x000000).setAlpha(0.20).setScale(0.36, 0.14).setDepth(2);
      this.npcGroup.add(npc);
      this.npcs.push({ sprite: npc, shadow, state: "wander", target: null, work: null, timer: 0, stuckT: 0, lastX: s.x, lastY: s.y, facing: 1 });
    });
    this.physics.add.collider(this.npcGroup, this.solids);
    this.physics.add.collider(this.npcGroup, this.npcGroup);
    this.physics.add.collider(this.player, this.npcGroup);
  }

  /* ============================================================
     ATMOSFER — ışık huzmeleri, toz, sıcak ambiyans, vinyet
     ============================================================ */
  buildAtmosphere() {
    const W = LEVEL.world.w, H = LEVEL.world.h;
    // ışık huzmeleri (Ege ışığı)
    [[330, 360, 35], [980, 360, -35]].forEach(([x, y, ang]) => {
      const shaft = this.add.image(x, y, "gg_soft").setTint(THEME.goldSoft).setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0.10).setAngle(ang).setScale(2.0, 5.2).setDepth(0.9);
      this.tweens.add({ targets: shaft, alpha: 0.15, duration: 6000, yoyo: true, repeat: -1, ease: "Sine.inOut" });
    });
    // toz zerreleri
    for (let i = 0; i < 18; i++) {
      const x = Phaser.Math.Between(240, 1040), y = Phaser.Math.Between(340, 640);
      const d = this.add.circle(x, y, 2, THEME.paper2, 0.0).setDepth(0.95);
      this.tweens.add({ targets: d, x: x + Phaser.Math.Between(20, 60), y: y + Phaser.Math.Between(30, 70), alpha: 0.22, duration: Phaser.Math.Between(4000, 9000), yoyo: true, repeat: -1, ease: "Sine.inOut", delay: Phaser.Math.Between(0, 3000) });
    }
    // sıcak ambiyans yıkaması
    const warm = this.add.rectangle(W / 2, H / 2, W, H, THEME.goldSoft, 0).setBlendMode(Phaser.BlendModes.ADD).setDepth(200).setScrollFactor(0);
    this.tweens.add({ targets: warm, alpha: 0.04, duration: 700 });
    // vinyet (4 köşe yumuşak karartma)
    [[0, 0], [W, 0], [0, H], [W, H]].forEach(([x, y]) =>
      this.add.image(x, y, "gg_soft").setTint(THEME.ink).setAlpha(0.42).setScale(7).setDepth(205).setScrollFactor(0));
  }

  /* ============================================================
     İPUCU BALONCUĞU
     ============================================================ */
  buildPrompt() {
    this.prompt = this.add.container(0, 0).setDepth(600).setVisible(false);
    const bg = this.add.rectangle(0, 0, 132, 30, THEME.ink, 0.92).setStrokeStyle(1.5, THEME.gold, 1);
    const tx = this.add.text(0, 0, "", { fontFamily: THEME.ui, fontSize: "13px", fontStyle: "700", color: THEME.s.goldSoft }).setOrigin(0.5);
    this.prompt.add([bg, tx]); this.promptBg = bg; this.promptTx = tx;
  }

  /* ============================================================
     HUD
     ============================================================ */
  buildHUD() {
    const W = this.scale.width;
    this.add.rectangle(W / 2, LEVEL.hud / 2, W, LEVEL.hud, THEME.ink2, 0.94).setScrollFactor(0).setDepth(1500);
    this.add.rectangle(W / 2, LEVEL.hud, W, 2, THEME.gold, 0.5).setScrollFactor(0).setDepth(1500);
    this.hudTask = this.add.text(18, LEVEL.hud / 2, "", { fontFamily: THEME.ui, fontSize: "14px", color: THEME.s.paper, wordWrap: { width: W * 0.42 } }).setOrigin(0, 0.5).setScrollFactor(0).setDepth(1501);
    this.hudVisited = this.add.text(W / 2, LEVEL.hud / 2, "", { fontFamily: THEME.ui, fontSize: "14px", fontStyle: "700", color: THEME.s.goldSoft }).setOrigin(0.5).setScrollFactor(0).setDepth(1501);
    this.hudRight = this.add.text(W - 132, LEVEL.hud / 2, "", { fontFamily: THEME.ui, fontSize: "14px", color: THEME.s.paper }).setOrigin(1, 0.5).setScrollFactor(0).setDepth(1501);
    buildLangPill(this, W - 74, LEVEL.hud / 2);
  }

  /* ============================================================
     MOBİL KONTROLLER
     ============================================================ */
  buildMobileControls() {
    const W = this.scale.width, H = this.scale.height;
    this.joy = { active: false, id: null, vec: new Phaser.Math.Vector2(0, 0), x: 116, y: H - 116, r: 60 };
    this.joyBase = this.add.circle(this.joy.x, this.joy.y, this.joy.r, THEME.ink2, 0.42).setStrokeStyle(2, THEME.gold, 0.7).setScrollFactor(0).setDepth(1550);
    this.joyThumb = this.add.circle(this.joy.x, this.joy.y, 28, THEME.goldSoft, 0.85).setScrollFactor(0).setDepth(1551);
    const bx = W - 100, by = H - 110;
    this.inspectBtn = this.add.circle(bx, by, 48, THEME.gold, 0.92).setStrokeStyle(2, THEME.goldSoft, 1).setScrollFactor(0).setDepth(1550).setInteractive({ useHandCursor: true });
    this.inspectBtnTx = this.add.text(bx, by, "", { fontFamily: THEME.ui, fontSize: "14px", fontStyle: "700", color: THEME.s.ink }).setOrigin(0.5).setScrollFactor(0).setDepth(1551);
    this.inspectBtn.on("pointerdown", () => this.tryInspect());

    this.input.on("pointerdown", (p) => {
      if (this.cardOpen) return;
      if (p.x < W * 0.5 && p.y > H * 0.42 && !this.joy.active) { this.joy.active = true; this.joy.id = p.id; this.updateJoy(p); }
    });
    this.input.on("pointermove", (p) => { if (this.joy && this.joy.active && p.id === this.joy.id) this.updateJoy(p); });
    const rel = (p) => { if (this.joy && this.joy.active && p.id === this.joy.id) { this.joy.active = false; this.joy.vec.set(0, 0); this.joyThumb.setPosition(this.joy.x, this.joy.y); } };
    this.input.on("pointerup", rel); this.input.on("pointerupoutside", rel);
  }

  updateJoy(p) {
    const v = new Phaser.Math.Vector2(p.x - this.joy.x, p.y - this.joy.y);
    const len = v.length(), max = this.joy.r;
    if (len > max) v.scale(max / len);
    this.joyThumb.setPosition(this.joy.x + v.x, this.joy.y + v.y);
    this.joy.vec.set(v.x / max, v.y / max);
  }

  /* ============================================================
     KÜRATÖR GÖREVİ
     ============================================================ */
  buildTaskQueue() {
    const present = new Set(this.paintings.map((e) => e.data.clueTag));
    let valid = CURATOR_TASKS.filter((tk) => present.has(tk.clueTag));
    if (!valid.length) valid = CURATOR_TASKS.slice();
    this.taskQueue = Phaser.Utils.Array.Shuffle(valid.slice());
    this._lastTag = null;
  }

  newCuratorTask() {
    if (!this.taskQueue || !this.taskQueue.length) this.buildTaskQueue();
    let next = this.taskQueue.shift();
    if (next && next.clueTag === this._lastTag && this.taskQueue.length) { this.taskQueue.push(next); next = this.taskQueue.shift(); }
    this.activeTask = next || null;
    this._lastTag = this.activeTask ? this.activeTask.clueTag : null;
    this.updateHud();
  }

  /* ============================================================
     ETKİLEŞİM
     ============================================================ */
  tryInspect() {
    if (this.cardOpen || this._ended) return;
    if (this.nearby) { this.openInfoCard(this.nearby.data); return; }
    if (this.nearExit) { this.endTour(); return; }
  }

  evaluateInspect(p) {
    if (!p.visited) {
      p.visited = true; this.visitedCount++;
      const e = this.paintings.find((x) => x.data === p);
      if (e) this.markVisited(e);
    }
    if (!this.curatorDone && this.activeTask) {
      if (p.clueTag === this.activeTask.clueTag) {
        this.score += 100; this.combo++; this.maxCombo = Math.max(this.maxCombo, this.combo); this.tasksCompleted++;
        this.showToast(t("correct"), "good");
        if (this.tasksCompleted >= TASK_GOAL) { this.curatorDone = true; this.activeTask = null; }
        else this.newCuratorTask();
      } else {
        this.showToast(t("wrong_hint"), "bad");
      }
    }
    this.updateHud();
    if (this.visitedCount >= this.total && !this._ending) { this._ending = true; this.time.delayedCall(800, () => this.endTour()); }
  }

  markVisited(entry) {
    const ch = entry.plaque.check;
    ch.setVisible(true).setScale(0);
    this.tweens.add({ targets: ch, scale: 1, duration: 240, ease: "Back.out" });
  }

  /* ============================================================
     LIGHTBOX (tam ekran, yakınlaştırmalı)
     ============================================================ */
  openInfoCard(p) {
    if (this.cardOpen) return;
    this.cardOpen = true; this.cardPainting = p;
    this.player.setVelocity(0, 0);
    if (this.joy) { this.joy.active = false; this.joy.vec.set(0, 0); this.joyThumb.setPosition(this.joy.x, this.joy.y); }
    this.evaluateInspect(p);
    this.renderLightbox(p);
  }

  renderLightbox(p, keepZoom) {
    if (this.card) { this.card.destroy(); this.card = null; }
    if (this.lbMaskG) { this.lbMaskG.destroy(); this.lbMaskG = null; }
    const W = this.scale.width, H = this.scale.height;
    const c = this.add.container(0, 0).setDepth(3000).setScrollFactor(0);

    const back = this.add.rectangle(W / 2, H / 2, W, H, THEME.ink, 0.88).setInteractive();
    back.on("pointerdown", (pt) => { if (!this._inArt(pt) && !this._inPanel(pt)) this.closeCard(); });
    c.add(back);

    // --- SOL: eser sahnesi (yakınlaştırmalı) ---
    const boxW = 720, boxH = 700, cx = 60 + boxW / 2, cy = H / 2;
    const tk = textureKeyFor(this, p.id);
    const src = this.textures.get(tk).getSourceImage();
    const iw = src.width || 800, ih = src.height || 954;
    const fit = Math.min((boxW - 40) / iw, (boxH - 40) / ih);

    // çerçeve + mat
    c.add(this.add.rectangle(cx, cy, boxW, boxH, THEME.ink2, 1).setStrokeStyle(7, THEME.gold, 1).setInteractive());
    c.add(this.add.rectangle(cx, cy, boxW - 14, boxH - 14).setStrokeStyle(3, THEME.goldSoft, 1));

    const img = this.add.image(cx, cy, tk).setScale(fit);
    c.add(img);
    // maske (yakınlaştırınca taşmasın)
    const mg = this.make.graphics({ add: false });
    mg.fillStyle(0xffffff, 1); mg.fillRect(cx - boxW / 2 + 10, cy - boxH / 2 + 10, boxW - 20, boxH - 20);
    img.setMask(mg.createGeometryMask());
    this.lbMaskG = mg;

    // zoom göstergesi
    const zlabel = this.add.text(cx - boxW / 2 + 16, cy + boxH / 2 - 24, "100%", { fontFamily: THEME.ui, fontSize: "12px", color: THEME.s.goldSoft });
    c.add(zlabel);

    this.lb = {
      img, base: fit, z: 1, px: 0, py: 0,
      cx, cy, boxW, boxH, zlabel,
      artL: cx - boxW / 2, artR: cx + boxW / 2, artT: cy - boxH / 2, artB: cy + boxH / 2,
    };

    // --- SAĞ: künye + uzun açıklama ---
    const px0 = 60 + boxW + 40, pw = W - px0 - 56;
    let y = cy - boxH / 2 + 6;
    const title = this.add.text(px0, y, tn(p.title), { fontFamily: THEME.display, fontStyle: "italic", fontSize: "34px", color: THEME.s.goldSoft, wordWrap: { width: pw } });
    c.add(title); y += title.height + 18;
    y = this._cardRow(c, px0, y, "artist", tn(p.artist), pw);
    y = this._cardRow(c, px0, y, "movement", tn(p.movement), pw);
    y = this._cardRow(c, px0, y, "period", tn(p.period), pw);
    y += 6;
    c.add(this.add.rectangle(px0, y, pw, 2, THEME.gold, 0.4).setOrigin(0, 0.5)); y += 18;
    const info = this.add.text(px0, y, tn(p.info), { fontFamily: THEME.body, fontSize: "17px", color: THEME.s.paper, wordWrap: { width: pw }, lineSpacing: 7 });
    c.add(info);
    // zoom ipucu
    c.add(this.add.text(px0, cy + boxH / 2 - 18, t("zoom_hint"), { fontFamily: THEME.ui, fontSize: "12px", color: THEME.s.muted, wordWrap: { width: pw } }).setOrigin(0, 0.5));

    // kapat
    const cbx = W - 44, cby = cy - boxH / 2 + 6;
    const cbc = this.add.circle(cbx, cby, 17, THEME.ink, 1).setStrokeStyle(1.5, THEME.gold, 1).setInteractive({ useHandCursor: true });
    const cbt = this.add.text(cbx, cby, "✕", { fontFamily: THEME.ui, fontSize: "16px", color: THEME.s.goldSoft }).setOrigin(0.5);
    cbc.on("pointerdown", () => this.closeCard());
    c.add([cbc, cbt]);
    c.add(this.add.text(W - 44, cy + boxH / 2 - 2, t("close") + " (Esc)", { fontFamily: THEME.ui, fontSize: "12px", color: THEME.s.muted }).setOrigin(1, 0.5));

    if (keepZoom) { this.lb.z = keepZoom.z; this.lb.px = keepZoom.px; this.lb.py = keepZoom.py; this.applyLB(); }
    else { c.setScale(0.96); this.tweens.add({ targets: c, scale: 1, duration: 180, ease: "Back.out" }); }
    this.card = c;
  }

  _cardRow(c, x, y, labelKey, value, pw) {
    const lbl = this.add.text(x, y, t(labelKey).toUpperCase(), { fontFamily: THEME.ui, fontSize: "11px", fontStyle: "700", color: THEME.s.gold });
    const val = this.add.text(x, y + 15, value || "—", { fontFamily: THEME.body, fontSize: "16px", color: THEME.s.paper, wordWrap: { width: pw || 470 } });
    c.add([lbl, val]);
    return y + 15 + val.height + 12;
  }

  buildLightboxInput() {
    this.input.on("wheel", (p, o, dx, dy) => {
      if (!this.cardOpen || !this.lb || !this._inArt(p)) return;
      this.lb.z = Phaser.Math.Clamp(this.lb.z * (dy > 0 ? 0.86 : 1.16), 1, 3.2);
      this.applyLB();
    });
    this._lastTap = 0; this._drag = null;
    this.input.on("pointerdown", (p) => {
      if (!this.cardOpen || !this.lb || !this._inArt(p)) return;
      const now = p.downTime || performance.now();
      if (now - this._lastTap < 300) { this.lb.z = this.lb.z > 1.05 ? 1 : 2.2; this.lb.px = 0; this.lb.py = 0; this.applyLB(); }
      this._lastTap = now; this._drag = { x: p.x, y: p.y };
    });
    this.input.on("pointermove", (p) => {
      if (!this.cardOpen || !this.lb || !this._drag || !p.isDown || this.lb.z <= 1.02) { if (this._drag) this._drag = { x: p.x, y: p.y }; return; }
      this.lb.px += (p.x - this._drag.x); this.lb.py += (p.y - this._drag.y);
      this._drag = { x: p.x, y: p.y }; this.applyLB();
    });
  }

  _inArt(p) { return this.lb && p.x >= this.lb.artL && p.x <= this.lb.artR && p.y >= this.lb.artT && p.y <= this.lb.artB; }
  _inPanel(p) { return p.x > (60 + 720 + 30); }

  applyLB() {
    const lb = this.lb; if (!lb) return;
    lb.img.setScale(lb.base * lb.z);
    const maxX = Math.max(0, (lb.img.displayWidth - (lb.boxW - 24)) / 2);
    const maxY = Math.max(0, (lb.img.displayHeight - (lb.boxH - 24)) / 2);
    lb.px = Phaser.Math.Clamp(lb.px, -maxX, maxX);
    lb.py = Phaser.Math.Clamp(lb.py, -maxY, maxY);
    lb.img.setPosition(lb.cx + lb.px, lb.cy + lb.py);
    lb.zlabel.setText(Math.round(lb.z * 100) + "%");
  }

  closeCard() {
    if (!this.cardOpen) return;
    this.cardOpen = false; this.cardPainting = null; this.lb = null; this._drag = null;
    if (this.lbMaskG) { this.lbMaskG.destroy(); this.lbMaskG = null; }
    if (this.card) { this.card.destroy(); this.card = null; }
  }

  /* ============================================================
     TOAST
     ============================================================ */
  showToast(msg, kind) {
    if (this.toast) { this.toast.destroy(); this.toast = null; }
    const W = this.scale.width;
    const color = kind === "good" ? THEME.s.goldSoft : THEME.s.paper;
    const stroke = kind === "good" ? THEME.gold : THEME.rust;
    const c = this.add.container(W / 2, LEVEL.hud + 44).setDepth(3500).setScrollFactor(0);
    const tx = this.add.text(0, 0, msg, { fontFamily: THEME.ui, fontSize: "16px", fontStyle: "700", color }).setOrigin(0.5);
    const bg = this.add.rectangle(0, 0, tx.width + 44, 38, THEME.ink2, 0.96).setStrokeStyle(2, stroke, 1);
    c.add([bg, tx]); c.setAlpha(0); this.toast = c;
    this.tweens.add({ targets: c, alpha: 1, duration: 160 });
    this.tweens.add({ targets: c, alpha: 0, delay: 1300, duration: 350, onComplete: () => { if (this.toast === c) { c.destroy(); this.toast = null; } } });
  }

  /* ============================================================
     HUD GÜNCELLE / DİL TAZELE / BİTİŞ
     ============================================================ */
  updateHud() {
    const task = this.curatorDone ? t("curator_done")
      : (this.activeTask ? (t("curator_intro") + " " + tn(this.activeTask.text)) : "");
    this.hudTask.setText(t("curator_label") + ": " + task);
    this.hudVisited.setText(t("hud_visited") + "  " + this.visitedCount + "/" + this.total);
    this.hudRight.setText(t("hud_time") + " " + fmtTime(this.getElapsed()) + "    " + t("hud_score") + " " + this.score);
  }

  getElapsed() { return performance.now() - this.startTime; }

  refreshTexts() {
    this.updateHud();
    if (this.exitLabel) this.exitLabel.setText(t("exit_label"));
    if (this.inspectBtnTx) this.inspectBtnTx.setText(t("inspect_btn"));
    this.paintings.forEach((e) => {
      e.plaque.artist.setText(tn(e.data.artist));
      e.plaque.period.setText(tn(e.data.period));
    });
    if (this.cardOpen && this.cardPainting) {
      const keep = this.lb ? { z: this.lb.z, px: this.lb.px, py: this.lb.py } : null;
      this.renderLightbox(this.cardPainting, keep);
    }
  }

  endTour() {
    if (this._ended) return; this._ended = true;
    const elapsed = this.getElapsed();
    let best = 0; try { best = parseInt(localStorage.getItem("gg-best") || "0", 10) || 0; } catch (e) {}
    if (this.score > best) { best = this.score; try { localStorage.setItem("gg-best", String(best)); } catch (e) {} }
    this.cameras.main.fadeOut(300, 21, 18, 14);
    this.time.delayedCall(320, () => this.scene.start("EndScene", {
      timeMs: elapsed, visited: this.visitedCount, total: this.total, score: this.score, maxCombo: this.maxCombo, best
    }));
  }

  /* ============================================================
     NPC GÜNCELLE
     ============================================================ */
  updateNPCs(time, dt) {
    const FL = this.FLOOR;
    this.npcs.forEach((n) => {
      const s = n.sprite;
      if (n.state === "contemplate") {
        s.setVelocity(0, 0);
        if (time > n.timer) { if (n.work) n.work._occupied = false; n.work = null; n.state = "wander"; }
      } else {
        // hedef yoksa seç
        if (!n.target) {
          const free = this.paintings.filter((p) => !p._occupied);
          const pick = Phaser.Utils.Array.GetRandom(free.length ? free : this.paintings);
          pick._occupied = true; n.work = pick;
          const tx = pick.place === "back" ? pick.x : pick.x + Phaser.Math.Between(-40, 40);
          const ty = pick.place === "back" ? FL + 56 : pick.ay + 34;
          n.target = { x: Phaser.Math.Clamp(tx, 40, 1240), y: Phaser.Math.Clamp(ty, FL + 20, 770) };
          n.state = "approach"; n.stuckT = 0;
        }
        const d = Phaser.Math.Distance.Between(s.x, s.y, n.target.x, n.target.y);
        if (d < 8) {
          s.setVelocity(0, 0); n.state = "contemplate"; n.timer = time + Phaser.Math.Between(4000, 8000); n.target = null;
        } else {
          const v = new Phaser.Math.Vector2(n.target.x - s.x, n.target.y - s.y).normalize().scale(d < 50 ? NPC_SPEED * 0.5 : NPC_SPEED);
          s.setVelocity(v.x, v.y);
          if (Math.abs(v.x) > 4) n.facing = v.x < 0 ? -1 : 1;
          // anti-stuck
          if (Phaser.Math.Distance.Between(s.x, s.y, n.lastX, n.lastY) < 0.5) { n.stuckT += dt; if (n.stuckT > 600) { if (n.work) n.work._occupied = false; n.target = null; n.state = "wander"; } }
          else n.stuckT = 0;
        }
      }
      n.lastX = s.x; n.lastY = s.y;
      s.setScale(n.facing * 0.66, 0.66 + Math.sin(time * 0.006 + s.x) * 0.01);
    });
  }

  /* ============================================================
     UPDATE
     ============================================================ */
  update(time, dt) {
    if (!this.player) return;

    // hareket
    let vx = 0, vy = 0;
    if (!this.cardOpen && !this._ended) {
      if (this.cursors.left.isDown || this.wasd.left.isDown) vx -= 1;
      if (this.cursors.right.isDown || this.wasd.right.isDown) vx += 1;
      if (this.cursors.up.isDown || this.wasd.up.isDown) vy -= 1;
      if (this.cursors.down.isDown || this.wasd.down.isDown) vy += 1;
      if (this.joy && this.joy.active) { vx += this.joy.vec.x; vy += this.joy.vec.y; }
    }
    this._moveVec.set(vx, vy);
    const moving = this._moveVec.lengthSq() > 0.0001;
    if (moving) this._moveVec.normalize().scale(SPEED);
    this.player.setVelocity(this._moveVec.x, this._moveVec.y);
    if (vx > 0.1) this._facing = 1; else if (vx < -0.1) this._facing = -1;
    this.player.setScale(this._facing * 0.74, 0.74 + Math.sin(time * 0.012) * (moving ? 0.03 : 0.012));

    if (!this.cardOpen && !this._ended) this.updateNPCs(time, dt);

    // gölgeler + y-sıralama (oyuncu + NPC + zemin eserleri)
    const pFoot = this.player.y + this.player.displayHeight * 0.5 - 4;
    this.playerShadow.setPosition(this.player.x, pFoot);
    this.playerRing.setPosition(this.player.x, pFoot + 2);
    this.player.setDepth(10 + pFoot * 0.12);
    this.npcs.forEach((n) => {
      const f = n.sprite.y + Math.abs(n.sprite.displayHeight) * 0.5 - 4;
      n.shadow.setPosition(n.sprite.x, f);
      n.sprite.setDepth(10 + f * 0.12);
    });
    this.paintings.forEach((e) => { if (e.container) e.container.setDepth(10 + e.sortY * 0.12); });

    // proximity
    let near = null, nd = INTERACT_DIST;
    for (let i = 0; i < this.paintings.length; i++) {
      const e = this.paintings[i];
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, e.ax, e.ay);
      if (d < nd) { nd = d; near = e; }
    }
    this.nearby = near;
    const dExit = Phaser.Math.Distance.Between(this.player.x, this.player.y, LEVEL.exit.x, LEVEL.exit.y);
    this.nearExit = (!near && dExit < EXIT_DIST);

    // glow
    for (let i = 0; i < this.paintings.length; i++) {
      const e = this.paintings[i];
      const want = (e === near) ? (0.42 + 0.16 * Math.sin(time / 220)) : 0;
      e.glow.setAlpha(Phaser.Math.Linear(e.glow.alpha, want, 0.18));
    }

    // ipucu
    if (!this.cardOpen && near) {
      this.prompt.setVisible(true).setPosition(near.promptX, Math.max(LEVEL.hud + 18, near.promptY));
      this.promptTx.setText(t("prompt_inspect")); this.promptBg.width = this.promptTx.width + 28;
    } else if (!this.cardOpen && this.nearExit) {
      this.prompt.setVisible(true).setPosition(LEVEL.exit.x, LEVEL.exit.y - 84);
      this.promptTx.setText(t("prompt_exit")); this.promptBg.width = this.promptTx.width + 28;
    } else { this.prompt.setVisible(false); }

    if (!this._ended) this.hudRight.setText(t("hud_time") + " " + fmtTime(this.getElapsed()) + "    " + t("hud_score") + " " + this.score);
  }
}
