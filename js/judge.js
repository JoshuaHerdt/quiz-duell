// Bewertet frei eingetippte Antworten: verzeiht Tippfehler, Artikel, Umlaute
// und Füllwörter, aber keine falschen Zahlen und kein Raten mit „oder“.

const FILLER = new Set(('der die das den dem des ein eine einen einem einer the a an ist sind war waren es er sie ' +
  'ich glaube denke meine sage wuerde sagen tippe auf mal vielleicht vllt bestimmt wahrscheinlich natuerlich also ' +
  'na klar im in am vom zum ungefaehr ca circa etwa genau antwort lautet und mit ja glaub doch eben halt').split(' '));

export function normalize(text) {
  return String(text).toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

const words = (text) => normalize(text).split(' ').filter(Boolean);
const core = (text) => {
  const all = words(text);
  const kept = all.filter((w) => !FILLER.has(w));
  return kept.length ? kept : all;
};

export function distance(a, b) {
  let prev2 = null;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + cost);
      if (prev2 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], prev2[j - 2] + 1);
    }
    prev2 = prev;
    prev = row;
  }
  return prev[b.length];
}

const tolerance = (len) => (len <= 4 ? 0 : len <= 7 ? 1 : len <= 11 ? 2 : 3);

// Kölner Phonetik: „Schäkspier“ klingt wie „Shakespeare“.
export function phonetic(text) {
  const s = normalize(text).replace(/[^a-z]/g, '');
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i], p = s[i - 1] || '', n = s[i + 1] || '';
    let d;
    if ('aeijouy'.includes(c)) d = '0';
    else if (c === 'h') d = '';
    else if (c === 'b' || (c === 'p' && n !== 'h')) d = '1';
    else if (c === 'd' || c === 't') d = 'csz'.includes(n) && n ? '8' : '2';
    else if ('fvwp'.includes(c)) d = '3';
    else if ('gkq'.includes(c)) d = '4';
    else if (c === 'c') {
      const hard = i === 0 ? 'ahkloqrux' : 'ahkoqux';
      d = n && hard.includes(n) && !(p && 'sz'.includes(p)) ? '4' : '8';
    } else if (c === 'x') d = p && 'ckq'.includes(p) ? '8' : '48';
    else if (c === 'l') d = '5';
    else if (c === 'm' || c === 'n') d = '6';
    else if (c === 'r') d = '7';
    else d = '8';
    out += d || '';
  }
  out = out.replace(/(.)\1+/g, '$1');
  return out[0] + out.slice(1).replace(/0/g, '');
}

function sameWord(given, wanted) {
  if (given === wanted) return true;
  if (/\d/.test(given) || /\d/.test(wanted)) return false;
  if (wanted.length >= 4 && given.startsWith(wanted) && ['n', 'en', 'e', 's', 'er', 'es'].includes(given.slice(wanted.length))) return true;
  return distance(given, wanted) <= tolerance(wanted.length);
}

function matches(given, wantedText) {
  const wanted = core(wantedText);
  const g = given.join(''), w = wanted.join('');
  if (g === w) return true;
  if (!/\d/.test(g + w)) {
    if (distance(g, w) <= tolerance(w.length)) return true;
    const pg = phonetic(g), pw = phonetic(w);
    if (pw.length >= 4 && pg === pw && Math.abs(g.length - w.length) <= 3) return true;
  }
  // Lösung steckt in einem kurzen Satz („das müsste Canberra sein“)
  return given.length <= wanted.length + 4 && wanted.every((x) => given.some((y) => sameWord(y, x)));
}

const UNITS = { null: 0, ein: 1, eins: 1, eine: 1, einen: 1, zwei: 2, zwo: 2, drei: 3, vier: 4, fuenf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwoelf: 12, sechzehn: 16, siebzehn: 17 };
const TENS = { zwanzig: 20, dreissig: 30, vierzig: 40, fuenfzig: 50, sechzig: 60, siebzig: 70, achtzig: 80, neunzig: 90 };

function wordNumber(w) {
  if (w in UNITS) return UNITS[w];
  if (w in TENS) return TENS[w];
  let m = w.match(/^(.*)tausend(.*)$/);
  if (m) {
    const a = m[1] ? wordNumber(m[1]) : 1, b = m[2] ? wordNumber(m[2].replace(/^und/, '')) : 0;
    return a === null || b === null ? null : a * 1000 + b;
  }
  m = w.match(/^(.*)hundert(.*)$/);
  if (m) {
    const a = m[1] ? wordNumber(m[1]) : 1, b = m[2] ? wordNumber(m[2].replace(/^und/, '')) : 0;
    return a === null || b === null ? null : a * 100 + b;
  }
  m = w.match(/^(.+)und(.+)$/);
  if (m && m[1] in UNITS && m[2] in TENS) return UNITS[m[1]] + TENS[m[2]];
  m = w.match(/^(.+)zehn$/);
  if (m && m[1] in UNITS) return UNITS[m[1]] + 10;
  return null;
}

export function readNumbers(text) {
  const cleaned = String(text).replace(/(\d)[.\s'’](?=\d{3}(?!\d))/g, '$1').replace(/(\d),(\d)/g, '$1.$2');
  const found = (cleaned.match(/\d+(?:\.\d+)?/g) || []).map(Number);
  const spelled = words(cleaned);
  for (const w of spelled) {
    if (/\d/.test(w)) continue;
    const n = wordNumber(w);
    // „ein“ und „eine“ sind meistens Artikel, keine Zahl
    if (n !== null && !(spelled.length > 1 && ['ein', 'eine', 'einen'].includes(w))) found.push(n);
  }
  return found;
}

export function judge(question, text) {
  const raw = String(text || '').trim().slice(0, 120);
  const given = core(raw);
  if (!given.length) return false;
  if (/^(ich )?(weiss (ich |es )?nicht|keine ahnung|ka|k a|kp)$/.test(normalize(raw))) return false;
  if (words(raw).includes('oder') || /[/;]/.test(raw.replace(/(\d)\/(\d)/g, '$1 $2'))) return false;

  if ((question.no || []).some((x) => normalize(x) === normalize(raw) || core(x).join('') === given.join(''))) return false;

  if (question.num !== undefined) {
    const numbers = readNumbers(raw);
    if (numbers.length) return numbers.every((n) => Math.abs(n - question.num) <= (question.tol || 0) + 1e-9);
  }
  if (question.all) return question.all.every((group) => group.some((x) => given.some((y) => sameWord(y, x) || (x.length >= 5 && y.includes(x)))));
  if (!question.a) return false;

  // Nennt jemand auch eine ausdrücklich falsche Antwort, zählt das nicht.
  const accepted = question.a.some((x) => matches(given, x));
  const exact = question.a.some((x) => core(x).join('') === given.join(''));
  const wrongToo = !exact && (question.no || []).some((x) => core(x).every((w) => given.includes(w)));
  return accepted && !wrongToo;
}

export const solution = (question) => question.show || question.a[0];
