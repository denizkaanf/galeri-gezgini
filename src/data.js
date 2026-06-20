/* =====================================================================
   data.js — PAINTINGS (Bölüm 9.3) + CURATOR_TASKS (9.4) + LEVEL yerleşimi
   İçerik gerçektir; uydurma sanatçı/eser adı yoktur.
   ===================================================================== */

const PAINTINGS = [
  { id:"post_empres", asset:"card-post-empres.jpg",
    title:{tr:"Post-Empresyonizm", en:"Post-Impressionism"},
    artist:{tr:"Arkas Koleksiyonu (seçki)", en:"Arkas Collection (selection)"},
    movement:{tr:"Post-Empresyonizm", en:"Post-Impressionism"},
    period:{tr:"19.–20. yüzyıl", en:"19th–20th c."},
    clueTag:"op_post",
    info:{tr:"Arkas Koleksiyonu 78 post-empresyonist eser barındırır; Maufra, Anquetin, Bernard, Denis, Vlaminck, Vuillard ve Valtat gibi isimlerle.",
          en:"The Arkas Collection holds 78 Post-Impressionist works, by names such as Maufra, Anquetin, Bernard, Denis, Vlaminck, Vuillard and Valtat."} },

  { id:"oryantalist", asset:"oryantalist.jpg",
    title:{tr:"Batılının Fırçasından", en:"From a Western Brush"},
    artist:{tr:"Batılı oryantalist ressamlar", en:"Western Orientalist painters"},
    movement:{tr:"Oryantalizm", en:"Orientalism"},
    period:{tr:"19. yüzyıl", en:"19th c."},
    clueTag:"orientalism",
    info:{tr:"Batılı ressamların gözünden Ege ve Doğu sahneleri; 150 yıla yayılan oryantalist seçkinin parçası.",
          en:"Aegean and Eastern scenes through Western painters' eyes; part of an Orientalist selection spanning 150 years."} },

  { id:"isik", asset:"card-isik.jpg",
    title:{tr:"Işığın Ustaları", en:"The Luminists"},
    artist:{tr:"Arkas Koleksiyonu (seçki)", en:"Arkas Collection (selection)"},
    movement:{tr:"Post-Empresyonizm / Lüminizm", en:"Post-Impressionism / Luminism"},
    period:{tr:"19.–20. yüzyıl", en:"19th–20th c."},
    clueTag:"op_post",
    info:{tr:"Işığı başrole alan post-empresyonist seçki — iç mekânda süzülen renk ve ışık çalışmaları.",
          en:"A Post-Impressionist selection that foregrounds light — studies of colour and luminosity in interiors."} },

  { id:"doga", asset:"card-doga.jpg",
    title:{tr:"Doğa, Bahçeler, Düşler", en:"Nature, Gardens, Dreams"},
    artist:{tr:"Nabis çevresi", en:"The Nabis circle"},
    movement:{tr:"Nabis / Post-Empresyonizm", en:"Nabis / Post-Impressionism"},
    period:{tr:"~1900", en:"c. 1900"},
    clueTag:"op_post",
    info:{tr:"Bonnard ve Vuillard'ın izinde, bahçeleri ve düşsel doğayı işleyen dekoratif resim damarı.",
          en:"In the wake of Bonnard and Vuillard, a decorative vein depicting gardens and dreamlike nature."} },

  { id:"anadolu", asset:"card-anadolu.jpg",
    title:{tr:"Anadolu Seyahatleri", en:"Anatolian Travels"},
    artist:{tr:"19. yy seyyah-ressamlar", en:"19th-c. traveller-artists"},
    movement:{tr:"Oryantalist gravür/resim", en:"Orientalist print/painting"},
    period:{tr:"19. yüzyıl", en:"19th c."},
    clueTag:"orientalism",
    info:{tr:"Avrupalı seyyahların Anadolu izlenimleri; kostüm, manzara ve antik kalıntılarla bezeli.",
          en:"European travellers' impressions of Anatolia; rich with costume, landscape and ancient ruins."} },

  { id:"izmir1819", asset:"card-18.19yy.jpg",
    title:{tr:"18.–19. yy İzmir: Batılı Bir Bakış", en:"18th–19th c. İzmir: A Western Gaze"},
    artist:{tr:"Batılı ressamlar", en:"Western painters"},
    movement:{tr:"Manzara / Portre", en:"Landscape / Portrait"},
    period:{tr:"18.–19. yüzyıl", en:"18th–19th c."},
    clueTag:"izmir",
    info:{tr:"Smyrna/İzmir limanı ve sakinlerinin Batılı gözünden temsili — kentin kozmopolit hafızası.",
          en:"Smyrna/İzmir's harbour and people seen through a Western lens — the city's cosmopolitan memory."} },

  { id:"asker", asset:"card-asker.jpg",
    title:{tr:"Asker Ressamlar", en:"Soldier Painters"},
    artist:{tr:"Asker Ressamlar kuşağı", en:"The Soldier-Painters"},
    movement:{tr:"Geç Osmanlı resmi", en:"Late Ottoman painting"},
    period:{tr:"19. yüzyıl", en:"19th c."},
    clueTag:"turkish",
    info:{tr:"19. yüzyılda askeri okullarda resimle tanışan ilk Türk ressam kuşağı — Türk resminin başlangıcı.",
          en:"The first generation of Turkish painters, who met painting in 19th-c. military schools — the start of Turkish painting."} },

  { id:"hoca", asset:"hoca-ali-riza.jpg",
    title:{tr:"Hoca Ali Rıza", en:"Hoca Ali Rıza"},
    artist:{tr:"Hoca Ali Rıza", en:"Hoca Ali Rıza"},
    movement:{tr:"Türk resmi (öncü)", en:"Turkish painting (pioneer)"},
    period:{tr:"1858–1930", en:"1858–1930"},
    clueTag:"turkish",
    info:{tr:"Türk resminin öncülerinden; ışık ve manzara duyarlılığıyla tanınır.",
          en:"A pioneer of Turkish painting, known for his sensitivity to light and landscape."} },

  { id:"vasarely", asset:"vasarely.jpg",
    title:{tr:"Victor Vasarely", en:"Victor Vasarely"},
    artist:{tr:"Victor Vasarely", en:"Victor Vasarely"},
    movement:{tr:"Op-Art", en:"Op-Art"},
    period:{tr:"1906–1997", en:"1906–1997"},
    clueTag:"opart",
    info:{tr:"Op-Art'ın kurucu ismi; geometrik yanılsama ve devinim üzerine eserler.",
          en:"A founder of Op-Art; works built on geometric illusion and movement."} },

  { id:"hali", asset:"hali.jpg",
    title:{tr:"Osmanlı Halı Sanatı", en:"Ottoman Carpet Art"},
    artist:{tr:"Anonim / Osmanlı", en:"Anonymous / Ottoman"},
    movement:{tr:"Dokuma sanatı", en:"Weaving art"},
    period:{tr:"1834–1930", en:"1834–1930"},
    clueTag:"object",
    info:{tr:"Arkas Koleksiyonu'nun dört ana grubundan biri: desen ve dokuma ustalığıyla Osmanlı halıları.",
          en:"One of the collection's four core groups: Ottoman carpets of pattern and weaving mastery."} },

  { id:"cam", asset:"cam-galle.jpg",
    title:{tr:"Camın Şairleri", en:"Poets of Glass"},
    artist:{tr:"Gallé · Daum · Lalique", en:"Gallé · Daum · Lalique"},
    movement:{tr:"Art Nouveau cam", en:"Art Nouveau glass"},
    period:{tr:"~1900", en:"c. 1900"},
    clueTag:"object",
    info:{tr:"Art Nouveau'nun üç büyük cam ustası: Gallé, Daum ve Lalique imzalı objeler.",
          en:"The three great Art Nouveau glassmakers: objects by Gallé, Daum and Lalique."} },

  { id:"ara", asset:"card-ara.jpg",
    title:{tr:"Ara Güler — Merhaba İzmir", en:"Ara Güler — Hello İzmir"},
    artist:{tr:"Ara Güler", en:"Ara Güler"},
    movement:{tr:"Belgesel fotoğraf", en:"Documentary photography"},
    period:{tr:"20. yüzyıl", en:"20th c."},
    clueTag:"photo",
    info:{tr:"'İstanbul'un gözü' Ara Güler'in objektifinden İzmir — belgesel fotoğrafın ustası.",
          en:"İzmir through the lens of Ara Güler, the 'eye of İstanbul' — a master of documentary photography."} },

  // --- OPSİYONEL EKSTRA ESERLER ---
  { id:"antik", asset:"card-antik.jpg",
    title:{tr:"Antik Anadolu'nun Tanıkları", en:"Witnesses of Ancient Anatolia"},
    artist:{tr:"Muharrem Kayhan Koleksiyonu", en:"Muharrem Kayhan Collection"},
    movement:{tr:"Antik heykel/eser", en:"Ancient sculpture/artifact"},
    period:{tr:"Antik dönem", en:"Antiquity"}, clueTag:"object",
    info:{tr:"Anadolu'nun antik uygarlıklarından heykel ve eserler.",
          en:"Sculptures and artifacts from Anatolia's ancient civilisations."} },

  { id:"sessizlik", asset:"card-sessizlik.jpg",
    title:{tr:"Sessizliğin Yankısı", en:"Echoes of Silence"},
    artist:{tr:"Ahmet Ertuğ", en:"Ahmet Ertuğ"},
    movement:{tr:"Mimari fotoğraf", en:"Architectural photography"},
    period:{tr:"21. yüzyıl", en:"21st c."}, clueTag:"photo",
    info:{tr:"Ahmet Ertuğ'un kütüphane ve opera mekânlarını işleyen büyük ölçekli fotoğrafları.",
          en:"Ahmet Ertuğ's large-scale photographs of libraries and opera houses."} },

  { id:"su", asset:"card-rit.jpg",
    title:{tr:"Su Manzaraları", en:"Landscapes of Water"},
    artist:{tr:"Arkas Koleksiyonu (seçki)", en:"Arkas Collection (selection)"},
    movement:{tr:"Deniz resmi", en:"Seascape"},
    period:{tr:"19.–20. yüzyıl", en:"19th–20th c."}, clueTag:"op_post",
    info:{tr:"Deniz ve suyun resimdeki yüzü — dalga, liman ve ışık çalışmaları.",
          en:"The face of sea and water in painting — studies of waves, harbours and light."} },

  { id:"ucdeniz", asset:"card-ucdeniz.jpg",
    title:{tr:"Üç Denizin Arasında", en:"Between Three Seas"},
    artist:{tr:"Osmanlı–Fransız kartografya", en:"Ottoman–French cartography"},
    movement:{tr:"Tarihi harita", en:"Historical maps"},
    period:{tr:"Osmanlı dönemi", en:"Ottoman era"}, clueTag:"object",
    info:{tr:"Osmanlı ve Fransız boğaz haritaları — denizciliğin ve coğrafyanın belgeleri.",
          en:"Ottoman and French strait maps — documents of seafaring and geography."} },

  { id:"picasso", asset:"picasso.jpg",
    title:{tr:"Picasso — Gösteri Sanatı", en:"Picasso — The Art of Spectacle"},
    artist:{tr:"Pablo Picasso", en:"Pablo Picasso"},
    movement:{tr:"Modern sanat", en:"Modern art"},
    period:{tr:"2019–20 sergisi", en:"2019–20 exhibition"}, clueTag:"opart",
    info:{tr:"Uluslararası 'Picasso–Méditerranée' kapsamında Arkas'ta sergilenen Picasso seçkisi.",
          en:"A Picasso selection shown at Arkas as part of the international 'Picasso–Méditerranée'."} },
];

// id → painting hızlı erişim
const PAINTING_BY_ID = {};
PAINTINGS.forEach(function (p) { PAINTING_BY_ID[p.id] = p; });

/* ---------- KÜRATÖR GÖREV HAVUZU (Bölüm 9.4) ---------- */
const CURATOR_TASKS = [
  { clueTag:"opart",       text:{tr:"Op-Art akımından bir eser bul.",        en:"Find a work from the Op-Art movement."} },
  { clueTag:"turkish",     text:{tr:"Türk resminin bir öncüsünü bul.",       en:"Find a pioneer of Turkish painting."} },
  { clueTag:"photo",       text:{tr:"Bir belgesel/mimari fotoğraf bul.",     en:"Find a documentary/architectural photograph."} },
  { clueTag:"orientalism", text:{tr:"Oryantalist bir sahne bul.",            en:"Find an Orientalist scene."} },
  { clueTag:"object",      text:{tr:"Resim olmayan bir eser bul (halı/cam/heykel/harita).", en:"Find a non-painting work (carpet/glass/sculpture/map)."} },
  { clueTag:"izmir",       text:{tr:"İzmir/Smyrna'yı anlatan bir eser bul.", en:"Find a work depicting İzmir/Smyrna."} },
];

/* ---------- KAÇ KÜRATÖR GÖREVİ ---------- */
const TASK_GOAL = 5;

/* ---------- SALON YERLEŞİMİ (3/4 perspektif) ----------
   Dünya 1280×800. Üst HUD bandı 48. Zemin çizgisi (duvar tabanı) y=300.
   Üst kısım (y 48..300) yükseklikli ARKA DUVAR yüzü (eserlerin asıldığı kahraman yüzey);
   alt kısım (y 300..800) perspektifli ahşap PARKE zemin.
   place:
     "back"    → arka duvara göz hizasında asılı (x,y = çerçeve merkezi; yaklaşım zeminden)
     "floor"   → zemin üstünde KAİDE (plinth) üzerinde duran pano
     "vitrine" → zeminde camlı sergi kasası (halı/cam gibi obje eserler)
   x,y = eserin görsel merkezi.
------------------------------------------------------------------- */
const LEVEL = {
  world:     { w: 1280, h: 800 },
  hud:       48,
  floorLine: 300,            // duvar tabanı / zeminin başladığı yer
  player:    { x: 620, y: 690 },
  exit:      { x: 1140, y: 762 },   // zemin alt-sağ: işaretli çıkış eşiği
  paintings: [
    // ARKA DUVAR (6) — göz hizası, y≈146
    { id:"post_empres", place:"back", x:212,  y:146 },
    { id:"oryantalist", place:"back", x:386,  y:146 },
    { id:"isik",        place:"back", x:560,  y:146 },
    { id:"doga",        place:"back", x:734,  y:146 },
    { id:"anadolu",     place:"back", x:908,  y:146 },
    { id:"vasarely",    place:"back", x:1082, y:146 },

    // ZEMİN KAİDELERİ (4) — pano + kaide
    { id:"izmir1819",   place:"floor", x:250, y:470 },
    { id:"asker",       place:"floor", x:250, y:650 },
    { id:"hoca",        place:"floor", x:1030, y:470 },
    { id:"ara",         place:"floor", x:1030, y:650 },

    // VİTRİNLER (2) — obje eserler, camlı kasa
    { id:"hali",        place:"vitrine", x:520, y:560 },
    { id:"cam",         place:"vitrine", x:780, y:560 },
  ],
};
