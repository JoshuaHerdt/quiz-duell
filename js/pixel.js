// Selbst gepixelte Minecraft-Zutaten, 16 × 16 wie im Spiel.
// Blöcke entstehen aus einem festen Zufallsmuster, Items aus kleinen Pixelkarten.

const N = 16;
const cache = new Map();

// Fester Zufall, damit jedes Bild bei allen Spielern gleich aussieht
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
}
const grid = (fn) => Array.from({ length: N }, (_, y) => Array.from({ length: N }, (_, x) => fn(x, y)));
const pick = (r, list) => list[Math.floor(r() * list.length)];

// Pixelkarte: Buchstabe = Farbe, Punkt = durchsichtig
const map = (rows, colors) => grid((x, y) => colors[rows[y]?.[x]] || null);

const BLOECKE = {
  Holzbretter() {
    const r = rng(7);
    return grid((x, y) => {
      const brett = Math.floor(y / 4), naht = brett % 2 ? 4 : 12;
      if (y % 4 === 3) return '#6b5130';
      if (x === naht) return '#7d5f37';
      return pick(r, ['#b8945f', '#b08c57', '#a98451', '#bc9a63', '#9f7b49']);
    });
  },
  Bruchstein() {
    const r = rng(3);
    const kerne = Array.from({ length: 9 }, () => [r() * N, r() * N, pick(r, ['#9a9a9a', '#8a8a8a', '#a8a8a8', '#7e7e7e'])]);
    const naechste = (x, y) => kerne.map(([a, b], i) => { const dx = Math.min(Math.abs(a - x), N - Math.abs(a - x)), dy = Math.min(Math.abs(b - y), N - Math.abs(b - y)); return [dx * dx + dy * dy, i]; }).sort((p, q) => p[0] - q[0]);
    return grid((x, y) => {
      const [[d1, i], [d2]] = naechste(x + 0.5, y + 0.5);
      if (Math.sqrt(d2) - Math.sqrt(d1) < 0.9) return pick(r, ['#535353', '#4a4a4a', '#5c5c5c']);
      return r() < 0.18 ? '#b4b4b4' : r() < 0.15 ? '#6f6f6f' : kerne[i][2];
    });
  },
  Sand() {
    const r = rng(11);
    return grid(() => pick(r, ['#dbd3a0', '#d8cf98', '#e2dbad', '#d1c78d', '#dcd5a4', '#c9be84']));
  },
  Wolle() {
    const r = rng(5);
    return grid((x, y) => ((x + 2 * y) % 5 === 0 ? '#d6dada' : pick(r, ['#eef0f0', '#e7eaea', '#f5f6f6', '#e1e4e4'])));
  },
};

// Staub (Redstone, Schwarzpulver): Häufchen aus Körnern
function staub(seed, farben) {
  const r = rng(seed);
  return grid((x, y) => {
    const dx = (x - 7.5) / 6.5, dy = (y - 8.5) / 5;
    if (dx * dx + dy * dy > 1 || r() < 0.38) return null;
    return pick(r, farben);
  });
}

const ITEMS = {
  Kohle: () => map([
    '................',
    '................',
    '.......aaa......',
    '.....aabcbaa....',
    '....abbbbbbba...',
    '...abcbbbbcbba..',
    '..abbbbcbbbbba..',
    '..abbbbbbbbcbaa.',
    '.abbcbbbbbbbbba.',
    '.abbbbbbcbbbba..',
    '..abbbbbbbbbba..',
    '..aabcbbbbcba...',
    '....abbbbbbaa...',
    '.....aaabbaa....',
    '........aa......',
    '................',
  ], { a: '#141414', b: '#2c2c2c', c: '#4d4d4d' }),
  Stock: () => map([
    '................',
    '.............ab.',
    '............abba',
    '...........abba.',
    '..........abba..',
    '.........abba...',
    '........abba....',
    '.......abba.....',
    '......abba......',
    '.....abba.......',
    '....abba........',
    '...abba.........',
    '..abba..........',
    '.abba...........',
    '.aba............',
    '..a.............',
  ], { a: '#3f2a14', b: '#8b6532' }),
  Eisenbarren: () => map([
    '................',
    '................',
    '................',
    '................',
    '.......aaaaaaa..',
    '......accccccba.',
    '.....acccccccba.',
    '....acccccccbba.',
    '...aaaaaaaaabba.',
    '..abbbbbbbbabda.',
    '..abbbbbbbbadda.',
    '..addddddddada..',
    '..aaaaaaaaaaa...',
    '................',
    '................',
    '................',
  ], { a: '#3a3a3a', b: '#c9c9c9', c: '#f0f0f0', d: '#8f8f8f' }),
  Netherquarz: () => map([
    '................',
    '..........aa....',
    '.........abba...',
    '........abcba...',
    '.......abccba...',
    '......abcbbba...',
    '.....abcbbbda...',
    '....abcbbbdda...',
    '...abbbbbdda....',
    '...abbbbdda.....',
    '..abbbbdda......',
    '..abbbdda.......',
    '..abddda........',
    '...aaaa.........',
    '................',
    '................',
  ], { a: '#5e4b45', b: '#e9e0d8', c: '#ffffff', d: '#c2b3a8' }),
  Redstone: () => staub(21, ['#ff2a1a', '#c81b0f', '#8f0e06', '#ff5a3c', '#e01e10']),
  Schwarzpulver: () => staub(17, ['#5d5d5d', '#3f3f3f', '#7a7a7a', '#2f2f2f', '#6a6a6a']),
};

const flach = (pixels) => {
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d');
  pixels.forEach((row, y) => row.forEach((col, x) => { if (col) { g.fillStyle = col; g.fillRect(x, y, 1, 1); } }));
  return c;
};

// Blöcke als kleiner Würfel wie im Inventar: oben hell, links mittel, rechts dunkel
function wuerfel(tex) {
  const S = 64, c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  const k = 1 / N, seite = (o, ax, ay, schatten) => {
    g.setTransform(ax[0] * k, ax[1] * k, ay[0] * k, ay[1] * k, o[0], o[1]);
    g.drawImage(tex, 0, 0);
    if (schatten) { g.fillStyle = `rgba(0,0,0,${schatten})`; g.fillRect(0, 0, N, N); }
  };
  seite([32, 3], [28, 14], [-28, 14], 0);
  seite([4, 17], [28, 14], [0, 30], 0.28);
  seite([32, 31], [28, -14], [0, 30], 0.45);
  return c;
}

// Gibt ein Bild-Element zurück oder null, wenn es die Zutat nicht als Pixelbild gibt
export function pixel(name) {
  const block = BLOECKE[name], make = block || ITEMS[name];
  if (!make) return null;
  if (!cache.has(name)) cache.set(name, (block ? wuerfel(flach(make())) : flach(make())).toDataURL());
  const img = document.createElement('img');
  img.src = cache.get(name);
  img.alt = name;
  img.className = `px${block ? ' wuerfel' : ''}`;
  img.draggable = false;
  return img;
}
