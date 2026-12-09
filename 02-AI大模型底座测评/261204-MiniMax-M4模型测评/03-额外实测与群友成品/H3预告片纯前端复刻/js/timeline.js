(function () {
  'use strict';
  var DB = window.DB;
  var S = DB.SLOT;

  // rect: [x, y, w, h] in stage units, or { k: [[frame, x, y, w, h], ...], e: 'easeName' }
  function C(id, f0, f1, rect, z) { return { id: id, f0: f0, f1: f1, rect: rect, z: z || 0 }; }
  var cards = [];

  // ---- 1 · bird
  cards.push(C('birds', 71, 128, S[0]));
  cards.push(C('birdwave', 86, 128, S[1]));
  cards.push(C('birdcard', 99, 128, S[2]));
  // ---- 2 · flowers
  cards.push(C('poppy', 128, 185, S[0]));
  cards.push(C('flock', 141, 185, S[1]));
  cards.push(C('flowerscard', 156, 185, S[2]));
  // ---- 3 · piano
  cards.push(C('piano', 185, 237, S[0]));
  cards.push(C('pianowave', 197, 237, S[1]));
  cards.push(C('pianocard', 208, 237, S[2]));
  // ---- 4 · water
  cards.push(C('waterdraw', 262, 298, [0, 296, 1136, 848], 0));
  cards.push(C('watersurf', 262, 333, { k: [[262, 1156, 300, 548, 840], [288, 1156, 300, 548, 840], [298, 860, 300, 840, 840]], e: 'inOutCubic' }, 1));
  cards.push(C('bubbles', 288, 333, S[2]));
  cards.push(C('bubbletext', 298, 333, [172, 484, 540, 488]));
  // ---- 5 · wave
  cards.push(C('nightwater', 333, 385, S[0]));
  cards.push(C('wavelines', 333, 426, S[2]));
  cards.push(C('surf', 385, 426, S[0]));
  // ---- 6 · fire
  cards.push(C('waterfire', 426, 516, S[0]));
  cards.push(C('droplets', 426, 456, S[2]));
  cards.push(C('flame', 432, 483, S[1]));
  cards.push(C('thermo', 456, 483, S[2]));
  cards.push(C('match', 483, 542, { k: [[483, 860, 300, 512, 840], [533, 860, 300, 512, 840], [538, 860, 300, 840, 840]], e: 'inOutCubic' }));
  cards.push(C('burst', 483, 538, S[2]));
  cards.push(C('binfire', 521, 600, [120, 440, 660, 700]));
  cards.push(C('orb', 538, 600, S[2]));
  cards.push(C('beachfire', 542, 600, S[1]));
  cards.push(C('sunset', 600, 659, { k: [[600, 860, 300, 840, 840], [601, 844, 300, 856, 840], [602, 816, 300, 884, 840], [603, 768, 300, 932, 840], [604, 712, 300, 988, 840],
    [605, 648, 300, 1052, 840], [606, 580, 300, 1120, 840], [607, 512, 300, 1192, 840], [653, 512, 300, 1192, 840], [654, 576, 300, 1128, 840], [655, 648, 300, 1056, 840],
    [656, 712, 300, 992, 840], [657, 768, 300, 936, 840], [658, 816, 300, 888, 840], [659, 844, 300, 860, 840]] }));
  cards.push(C('ring', 600, 659, S[2]));
  // ---- 7 · vinyl / wood
  cards.push(C('arcs', 659, 738, S[0]));
  cards.push(C('vinyl', 659, 714, S[1]));
  cards.push(C('lighttext', 659, 794, S[2]));
  cards.push(C('chair', 714, 794, { k: [[714, 860, 300, 840, 840], [740, 860, 300, 840, 840], [741, 860, 300, 820, 840], [742, 860, 300, 760, 840], [743, 860, 300, 680, 840],
    [744, 860, 300, 596, 840], [745, 860, 300, 536, 840], [746, 860, 300, 512, 840], [790, 860, 300, 512, 840], [791, 860, 300, 544, 840], [792, 860, 300, 624, 840],
    [793, 860, 300, 728, 840], [794, 860, 300, 808, 840]] }, 0));
  cards.push(C('woodcard', 738, 794, S[0]));
  cards.push(C('woodwave', 738, 794, { k: [[738, 1720, 300, 840, 840], [740, 1720, 300, 840, 840], [741, 1700, 300, 860, 840], [742, 1640, 300, 920, 840], [743, 1556, 300, 1004, 840],
    [744, 1408, 300, 1152, 840], [745, 1388, 300, 1172, 840], [746, 1384, 300, 1176, 840], [790, 1384, 300, 1176, 840], [791, 1416, 300, 1144, 840], [792, 1500, 300, 1060, 840],
    [793, 1604, 300, 956, 840], [794, 1688, 300, 872, 840]] }, 1));
  // ---- 8 · forest
  cards.push(C('forest', 794, 845, S[0]));
  cards.push(C('leaf', 810, 845, S[2]));
  // ---- 9 · canopy
  cards.push(C('canopy', 845, 888, S[1]));
  // ---- 10 · sand
  cards.push(C('sandmarks', 888, 935, S[0]));
  cards.push(C('bark', 903, 935, S[2]));
  // ---- 11 · finger in sand
  cards.push(C('fingersand', 935, 978, S[1]));
  // ---- 12 · cloud
  cards.push(C('cloud', 978, 1022, S[0]));
  cards.push(C('tree', 992, 1022, S[2]));
  // ---- 13 · cloud + tree
  cards.push(C('cloudtree', 1022, 1075, S[1]));
  // ---- 14 · seeds
  cards.push(C('soil', 1075, 1163, S[0]));
  cards.push(C('seedhead', 1075, 1164, S[2]));
  // ---- 15 · montage (centre card grows from 840 to 2560 wide)
  var mk = [[1163, 840], [1204, 840], [1205, 856], [1211, 864], [1214, 872], [1217, 880], [1223, 888], [1226, 896], [1229, 904], [1232, 920], [1235, 928], [1238, 936],
    [1241, 952], [1244, 960], [1247, 976], [1250, 992], [1253, 1008], [1256, 1024], [1259, 1048], [1262, 1064], [1265, 1088], [1268, 1104], [1271, 1136], [1274, 1160],
    [1277, 1192], [1280, 1216], [1283, 1248], [1286, 1288], [1289, 1320], [1292, 1360], [1295, 1400], [1298, 1448], [1301, 1488], [1304, 1544], [1307, 1604], [1310, 1664],
    [1313, 1736], [1316, 1816], [1319, 1904], [1322, 2000], [1325, 2090], [1328, 2292], [1331, 2560]];
  var mkeys = mk.map(function (k) { return [k[0], 1280 - k[1] / 2, 300, k[1], 840]; });
  var ms = [1163, 1191, 1210, 1225, 1234, 1242, 1249, 1256, 1262, 1267, 1271, 1274, 1276, 1278, 1280, 1282, 1284, 1286, 1288, 1290, 1292, 1294, 1296, 1298, 1300, 1302,
    1304, 1306, 1308, 1310, 1312, 1314, 1316, 1318, 1320, 1322, 1324, 1326, 1328, 1330, 1332];
  for (var i = 0; i < 40; i++) {
    var id = 'm' + (i < 10 ? '0' : '') + i;
    cards.push(C(id, ms[i], ms[i + 1], { k: mkeys, e: 'lin' }, 2));
  }

  // ---- captions (t0 = first glyph frame, s = scramble-only frames, t1 = fully resolved; measured from the reference)
  var WHITE = '#ffffff';
  var captions = [
    { id: 'open', text: 'The world is multimodal.', cx: 1275, baseline: 731, size: 50, f0: 0, f1: 66, mode: 'fade', color: [188, 188, 188], fin: [0, 14], fout: [52, 65] },
    { id: 'water', text: 'Water', cx: 2117, baseline: 734, size: 72, f0: 237, f1: 288, t0: 239, s: 4, t1: 248, p: 1.0, color: WHITE, seed: 3 },
    { id: 'water2', text: 'Water', cx: 1272, baseline: 737, size: 72, f0: 337, f1: 350, t0: 337, s: 4, t1: 345, p: 1.0, erase: [5, 3, 1, 0], eraseF: 346, color: WHITE, seed: 4 },
    { id: 'wave', text: 'Wave', cx: 1272, baseline: 737, size: 72, f0: 351, f1: 378, t0: 351, s: 4, t1: 358, p: 1.0, erase: [4, 3, 2, 1, 0], eraseF: 373, color: WHITE, seed: 5 },
    { id: 'surf', text: 'Surf a wave', cx: 1274, baseline: 737, size: 72, f0: 378, f1: 426, t0: 378, s: 6, t1: 388, p: 1.2, color: WHITE, seed: 7 },
    { id: 'fire', lines: ['Fire in', 'the sunlight'], left: 78, baseline: 1035, leading: 54, size: 72, f0: 601, f1: 654, t0: 601, s: 5, t1: 612, p: 1.8, color: '#f0702a', scrambleColor: '#ffffff', striped: true, glow: 'rgba(240,90,30,0.55)', seed: 9 },
    { id: 'forest', text: 'Forest breathes through leaves', cx: 1273, baseline: 728, size: 46, f0: 796, f1: 845, t0: 798, s: 6, t1: 811, p: 1.25, color: WHITE, seed: 11 },
    { id: 'hand', text: 'Hand wakes grain', cx: 1273.5, baseline: 728, size: 46, f0: 889, f1: 935, t0: 891, s: 4, t1: 901, p: 1.35, color: WHITE, seed: 13 },
    { id: 'cloud', text: 'Cloud remembers the tree', cx: 1273.5, baseline: 729, size: 46, f0: 979, f1: 1022, t0: 981, s: 5, t1: 993, p: 1.3, color: WHITE, seed: 15 },
    { id: 'seed', text: 'Something begins again', cx: 1274, baseline: 728, size: 46, f0: 1076, f1: 1163, t0: 1076, s: 7, t1: 1092, p: 1.5, color: WHITE, seed: 17 },
    { id: 'now', text: 'Now, it begins with everyone.', cx: 1279.5, baseline: 728, size: 40, f0: 1333, f1: 1419, t0: 1333, s: 4, t1: 1355, p: 2.0, fade: [1333, 1337, 0.42], color: WHITE, seed: 19 }
  ];
  var chapters = [
    { f: 0, name: 'The world is multimodal.' }, { f: 71, name: 'bird.' }, { f: 128, name: 'ON FLOWERS' }, { f: 185, name: 'PIANO' },
    { f: 237, name: 'Water' }, { f: 333, name: 'Wave' }, { f: 426, name: 'Fire' }, { f: 659, name: 'Light / Wood' },
    { f: 794, name: 'Forest' }, { f: 845, name: 'Canopy' }, { f: 888, name: 'Hand wakes grain' }, { f: 978, name: 'Cloud' },
    { f: 1075, name: 'Something begins again' }, { f: 1163, name: 'Montage' }, { f: 1332, name: 'Now, it begins with everyone.' }, { f: 1419, name: 'MiniMax H3' }
  ];

  DB.timeline = { cards: cards, captions: captions, chapters: chapters, logo: { f0: 1419, f1: 1501, cx: 1280, cy: 720, scale: 1 } };

  DB.rectAt = function (card, f) {
    var r = card.rect;
    if (r.length === 4) return r;
    return DB.key(r.k, f, r.e);
  };

  DB.cardsAt = function (f) {
    var out = [];
    for (var i = 0; i < cards.length; i++) { var c = cards[i]; if (f >= c.f0 && f < c.f1) out.push(c); }
    out.sort(function (a, b) { return a.z - b.z; });
    return out;
  };

  DB.captionsAt = function (f) {
    var out = [];
    for (var i = 0; i < captions.length; i++) { var c = captions[i]; if (f >= c.f0 && f < c.f1) out.push(c); }
    return out;
  };

  DB.chapterAt = function (f) {
    var cur = chapters[0];
    for (var i = 0; i < chapters.length; i++) if (f >= chapters[i].f) cur = chapters[i];
    return cur;
  };
})();
