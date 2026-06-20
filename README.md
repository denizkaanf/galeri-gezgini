# Galeri Gezgini — Arkas Sanat 2D Web Oyunu

Yukarıdan bakışlı (top-down) 2D müze gezme oyunu. Oyuncu, **Arkas Sanat Merkezi**'ni
temsil eden bir galeride dolaşır, gerçek **Arkas Koleksiyonu** eserlerine yaklaşıp
künyelerini okur, küratörün istediği eserleri bulur; süre ve puanla biten kısa,
zarif, eğitici bir tur yaşar.

> CDM 100 · Multimedya Sunum Ödevi · Deniz Kaan Fener
> Daha önceki iki dilli "Arkas Sanat Merkezi" web sunumunun oyunlaştırılmış sürümü.

## Nasıl çalıştırılır

Tarayıcı, görselleri `file://` altında güvenlik nedeniyle yükleyemeyebilir; bu yüzden
**basit bir statik sunucu** önerilir:

```bash
cd galeri-gezgini
python3 -m http.server 8123
# tarayıcıda aç: http://localhost:8123
```

(İstersen herhangi bir statik sunucu: `npx serve`, VS Code Live Server vb.)

## Kontroller

| Eylem | Klavye | Dokunmatik |
|---|---|---|
| Hareket | `WASD` / Ok tuşları | Sol alt sanal joystick |
| İncele | `E` / `Space` | Sağ alt **İncele** düğmesi |
| Kapat | `Esc` / ✕ | Kart üstündeki ✕ |
| Dil değiştir | `L` | Sağ üst **TR / EN** pili |

## Oynanış

1. Galeride gez, bir esere yaklaş → **İncele (E)** ipucu + altın glow belirir.
2. İncele → künye kartı açılır (görsel + sanatçı / akım / dönem + bilgi); eser **ziyaret edildi** sayılır.
3. Üstteki **küratör görevini** karşılayan eseri incele → **+100 puan**, yeni görev.
4. Tüm eserler gezilince ya da çıkışa gidince **tur biter**: süre + ziyaret + puan özeti.

## Diller
Tek butonla (veya `L`) **eksiksiz TR ⇄ EN** geçişi — menü, HUD, görev, ipuçları,
**açık künye kartı** ve bitiş ekranı dahil her metin anında değişir; seçim
`localStorage`'da kalıcıdır.

## Teknik
- **Phaser 3** (CDN'den, sürüm sabit `3.80.1`) — kurulum / build yok.
- Tek `index.html` + `src/` (sahneler, veri, diller) + `assets/` (gerçek eser görselleri).
- Görsel kimlik: sunumdan miras palet (kâğıt/altın) ve tipografi (Fraunces · Spectral · Archivo).

## Dosya yapısı
```
galeri-gezgini/
├─ index.html
├─ assets/            ← Arkas Sanat Merkezi / Koleksiyon görselleri
└─ src/
   ├─ main.js         ← Phaser config
   ├─ strings.js      ← diller (STRINGS) + i18n + tema + ortak UI
   ├─ data.js         ← PAINTINGS + CURATOR_TASKS + salon yerleşimi
   └─ scenes/         ← Boot · Title · Gallery · End
```

## Telif
Görseller Arkas Sanat Merkezi'nin resmî arşivinden alınmıştır. Bu bir öğrenci/eğitim
çalışmasıdır, ticari amaç taşımaz; tüm eser ve fotoğraf hakları Arkas Sanat Merkezi'ne aittir.
