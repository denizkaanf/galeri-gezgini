/* =====================================================================
   main.js — Phaser config + oyunu başlat
   (i18n yardımcıları strings.js içinde; runtime'da global `game`'i kullanır)
   ===================================================================== */
const config = {
  type: Phaser.AUTO,
  parent: "game",
  backgroundColor: "#15120E",
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 1280,
    height: 800,
  },
  physics: {
    default: "arcade",
    arcade: { debug: false },
  },
  render: { pixelArt: false, antialias: true },
  scene: [BootScene, TitleScene, GalleryScene, EndScene],
};

const game = new Phaser.Game(config);

// başlangıç dilini DOM'a yansıt
document.documentElement.lang = LANG;
