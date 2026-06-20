/* =====================================================================
   BootScene — görselleri yükle, fontları hazırla, yükleme çubuğu göster
   ===================================================================== */
class BootScene extends Phaser.Scene {
  constructor() { super("BootScene"); }

  preload() {
    const W = this.scale.width, H = this.scale.height;

    // --- yükleme çubuğu ---
    const barW = 360, barH = 8;
    const cx = W / 2, cy = H / 2;
    this.add.text(cx, cy - 46, "Galeri Gezgini", {
      fontFamily: THEME.display, fontSize: "30px", color: THEME.s.goldSoft
    }).setOrigin(0.5);
    const label = this.add.text(cx, cy - 14, "Arkas Sanat Merkezi", {
      fontFamily: THEME.ui, fontSize: "13px", color: THEME.s.muted
    }).setOrigin(0.5);
    const frame = this.add.rectangle(cx, cy + 20, barW, barH, THEME.ink2)
      .setStrokeStyle(1, THEME.gold, 0.6);
    const fill = this.add.rectangle(cx - barW / 2 + 1, cy + 20, 1, barH - 2, THEME.goldSoft)
      .setOrigin(0, 0.5);
    this.load.on("progress", function (p) { fill.width = (barW - 2) * p; });

    // --- görseller (başlık + çekirdek 12 eser) ---
    // Yalnız ihtiyaç duyulanları yükle (Bölüm 14 perf). Anahtar = painting.id
    this.load.image("bina", "assets/bina-cephe.jpg");
    LEVEL.paintings.forEach(function (slot) {
      const p = PAINTING_BY_ID[slot.id];
      if (p) this.load.image(p.id, "assets/" + p.asset);
    }, this);

    // --- eksik görsel: kaydet, fallback'e devret (Bölüm 7) ---
    this.load.on("loaderror", function (file) {
      FAILED_ASSETS.add(file.key);
      console.warn("[Galeri Gezgini] Görsel yüklenemedi, placeholder kullanılacak:", file.key);
    });
  }

  create() {
    this._advanced = false;
    const go = () => {
      if (this._advanced) return;
      this._advanced = true;
      const boot = document.getElementById("boot");
      if (boot) boot.classList.add("hide");
      this.scene.start("TitleScene");
    };

    // Fontlar hazır olunca devam et; takılırsa 2.5sn sonra yine de geç.
    if (document.fonts && document.fonts.load) {
      Promise.all([
        document.fonts.load('700 16px "Fraunces"'),
        document.fonts.load('400 16px "Spectral"'),
        document.fonts.load('600 16px "Archivo"'),
      ]).then(go).catch(go);
      this.time.delayedCall(2500, go);
    } else {
      this.time.delayedCall(200, go);
    }
  }
}
