// Checks one Advanced Edition chapter (or all of them).  node tools/check-adult.cjs <slug> <NN> [--links]   or   node tools/check-adult.cjs --all
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
const words = (s) => String(s || '').split(/\s+/).filter(Boolean);
const grams = (s, n = 9) => { const w = words(s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '')), g = new Set(); for (let i = 0; i + n <= w.length; i++) g.add(w.slice(i, i + n).join(' ')); return g; };
async function check(slug, nn, links) {
  const f = path.join(R, 'adult-src', slug, `part-${nn}.json`), bad = [];
  let p; try { p = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return { bad: ['cannot read: ' + e.message], words: 0 }; }
  const need = (c, m) => { if (!c) bad.push(m); };
  need(p.n === +nn, 'n is wrong'); need(p.title && p.when, 'title/when missing');
  const aw = words(p.abstract).length; need(aw >= 110 && aw <= 200, `abstract has ${aw} words (120-180)`);
  need(Array.isArray(p.sections) && p.sections.length >= 6 && p.sections.length <= 9, 'needs 6-9 sections');
  const paras = []; let tables = 0, eqs = 0; const ns = (p.sources || []).length, cited = new Set();
  const cite = (s) => { for (const m of String(s).matchAll(/\[(\d+(?:\s*[,–-]\s*\d+)*)\]/g)) for (const x of m[1].split(',')) { const r = x.split(/[–-]/).map(Number); for (let i = r[0]; i <= (r[1] ?? r[0]); i++) { cited.add(i); if (i < 1 || i > ns) bad.push(`citation [${i}] has no source`); } } };
  for (const s of p.sections || []) {
    need(s.heading && Array.isArray(s.blocks) && s.blocks.length, 'section without heading/blocks'); let has = false;
    for (const b of s.blocks || []) {
      if (typeof b === 'string') { paras.push(b); if (/\[\d/.test(b)) has = true; cite(b); }
      else if (b && b.eq) { eqs++; need(typeof b.eq === 'string', 'bad eq'); }
      else if (b && b.table) { tables++; const t = b.table; need(t.caption && Array.isArray(t.head) && Array.isArray(t.rows) && t.rows.length >= 2 && t.rows.every((r) => Array.isArray(r) && r.length === t.head.length), `table columns do not match: ${t.caption}`); cite(t.caption); if (/\[\d/.test(t.caption || '')) has = true; }
      else bad.push('unknown block: ' + JSON.stringify(b).slice(0, 80));
    }
    need(has, `no citation in section "${s.heading}"`);
  }
  const text = paras.join('\n'), n = words(text).length;
  need(n >= 3750, `only ${n} words (3,750 minimum)`); need(n <= 5200, `${n} words is too long`); need(tables >= 1, 'needs a table');
  need((p.terms || []).length >= 6 && p.terms.every((t) => t.term && t.def), 'needs 6-10 terms');
  need((p.check || []).length === 4 && p.check.every((c) => c.q && c.a && c.why && Array.isArray(c.wrong) && c.wrong.length === 3 && new Set([c.a, ...c.wrong]).size === 4), 'needs 4 complete check questions');
  need((p.discussion || []).length === 3, 'needs 3 discussion questions'); need(ns >= 6 && ns <= 14, `${ns} sources (6-12)`);
  need((p.sources || []).every((s) => s.title && s.publisher && /^https?:\/\/[^\s]+$/.test(s.url)), 'bad source entry');
  for (let i = 1; i <= ns; i++) if (!cited.has(i)) bad.push(`source ${i} is never cited`);
  const all = JSON.stringify(p); if (/<\/?[a-z][^>]*>|\*\*|\\\\(frac|times|sqrt)|\$\$/i.test(all)) bad.push('HTML, Markdown or LaTeX found');
  if (/\p{Extended_Pictographic}/u.test(all.replace(/[©®™]/g, ''))) bad.push('emoji found'); if (/!/.test(text)) bad.push('exclamation mark found (fine only inside a verified quotation or a factorial)');
  const paraSet = new Set(); for (const x of paras) { if (paraSet.has(x)) bad.push('repeated paragraph'); paraSet.add(x); }
  const kid = path.join(R, 'deep', 'src', slug, `part-${nn}.json`);
  if (fs.existsSync(kid)) { const k = JSON.parse(fs.readFileSync(kid, 'utf8')), a = grams(text), b = grams(k.sections.flatMap((s) => s.paragraphs).join('\n') + '\n' + k.deepDive); let same = 0; for (const g of a) if (b.has(g)) same++; if (same > 25) bad.push(`${same} nine-word runs copied from the family edition (rewrite them)`); }
  if (links) await Promise.all((p.sources || []).map(async (s) => { try { const r = await fetch(s.url, { headers: { 'User-Agent': 'Mozilla/5.0' }, redirect: 'follow', signal: AbortSignal.timeout(20000) }); if ([404, 410].includes(r.status) || r.status >= 500) bad.push(`link ${r.status}: ${s.url}`); } catch (e) { bad.push(`link did not answer (try again): ${s.url}`); } }));
  return { bad, words: n, tables, eqs, sources: ns };
}
module.exports = check;
if (require.main === module) (async () => {
  const [a, b] = process.argv.slice(2), links = process.argv.includes('--links');
  if (a !== '--all') { const nn = String(b).padStart(2, '0'), r = await check(a, nn, links); console.log(`${a} ${nn}: ${r.words} words, ${r.tables} tables, ${r.eqs} equations, ${r.sources} sources`); console.log(r.bad.length ? 'FIX:\n- ' + r.bad.join('\n- ') : 'OK'); process.exit(r.bad.length ? 1 : 0); }
  let done = 0, tot = 0, chk = 0; const src = path.join(R, 'adult-src');
  for (const slug of fs.readdirSync(src).filter((d) => fs.statSync(path.join(src, d)).isDirectory())) { const have = [], prob = [];
    for (let i = 1; i <= 20; i++) { const nn = String(i).padStart(2, '0'); if (!fs.existsSync(path.join(src, slug, `part-${nn}.json`))) continue; const r = await check(slug, nn, links); tot += r.words; if (r.bad.length) prob.push(`${nn}: ${r.bad.join('; ')}`); else { done++; have.push(nn); } if (fs.existsSync(path.join(src, slug, `checked-${nn}.txt`))) chk++; }
    console.log(`${slug}: ${have.length}/20 good`); prob.forEach((x) => console.log('   ' + x)); }
  console.log(`TOTAL ${done}/280 good chapters, ${chk} fact-checked, ${tot.toLocaleString('en-US')} words`);
})();
