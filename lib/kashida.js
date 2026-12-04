// display-only stretching (tatweel) for bold text and headings — same technique as the guide site.
const DUAL = 'بتثجحخسشصضطظعغفقكلمنهيئى';
const AR = /[\u0621-\u064A\u0671-\u06D3]/;

export function kash(word) {
  if (word.includes('\u0640')) return word;
  const ch = [...word];
  if (ch.length < 3) return word;
  const spots = [];
  for (let i = 0; i < ch.length - 1; i++) {
    if (!DUAL.includes(ch[i])) continue;
    const nx = ch[i + 1];
    if (!AR.test(nx) || nx === 'ء') continue;
    if (ch[i] === 'ل' && 'اأإآ'.includes(nx)) continue;
    if (i === 0 && ch.length < 4) continue;
    spots.push(i);
  }
  if (!spots.length) return word;
  const n = ch.length >= 5 ? 2 : 1;
  const picks = [spots[0]];
  if (ch.length >= 6) {
    const later = spots.find((x) => x >= spots[0] + 2);
    if (later !== undefined) picks.push(later);
  }
  for (const p of picks.reverse()) ch.splice(p + 1, 0, '\u0640'.repeat(n));
  return ch.join('');
}

export function kashText(s) {
  return s.replace(/[\u0621-\u064A\u0671-\u06D3]+/g, (w) => kash(w));
}

export function kashTree(root) {
  if (!root) return;
  root.querySelectorAll('h1,h2,h3,h4,h5,h6,strong,b,th').forEach((el) => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n;
    const list = [];
    while ((n = w.nextNode())) list.push(n);
    for (const t of list) t.data = kashText(t.data);
  });
}
