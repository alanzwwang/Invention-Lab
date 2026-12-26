// Writes the adult chapters as plain text files, five chapters in each, so another AI can check the facts.
// node tools/export-for-check.cjs "<folder>"
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), OUT = process.argv[2];
if (!OUT) { console.log('Give the folder to write to.'); process.exit(1); }
const SRC = path.join(R, 'adult-src'), pad = (n) => String(n).padStart(2, '0'), check = require('./check-adult.cjs');
const notes = fs.readFileSync(path.join(SRC, 'REVIEW-NOTES.md'), 'utf8').split('## Points for the fact-checkers')[1].split('\n').filter((l) => l.startsWith('- '));
const HOW = `Please check the facts in these chapters. Look things up on trustworthy websites, and don't guess.
Check the dates, numbers, names, quotations, "first" and "largest" claims, sums, and the quiz answers.
Start with the "Not sure about" list, because the writers already had doubts there.
Only list real mistakes. For each one, answer exactly like this:

STORY and CHAPTER:
WRONG (copy the exact sentence):
RIGHT (the corrected sentence):
SOURCE (web address):

If a chapter has no mistakes, write its number and "no mistakes found".`;
const block = (b) => typeof b === 'string' ? b : b.eq ? `Equation: ${b.eq}\n(${b.where || ''})` : `Table: ${b.table.caption}\n${[b.table.head, ...b.table.rows].map((r) => r.join(' | ')).join('\n')}`;
const text = (p) => [`${'='.repeat(70)}\nCHAPTER ${p.n}: ${p.title} (${p.when})\n${'='.repeat(70)}`, `ABSTRACT\n${p.abstract}`,
  ...p.sections.map((s) => `${s.heading.toUpperCase()}\n${s.blocks.map(block).join('\n\n')}`),
  `KEY TERMS\n${p.terms.map((t) => `${t.term}: ${t.def}`).join('\n')}`,
  `QUIZ\n${p.check.map((q, i) => `${i + 1}. ${q.q}\n   Right answer: ${q.a}\n   Wrong answers: ${q.wrong.join(' / ')}\n   Why: ${q.why}`).join('\n')}`,
  `SOURCES\n${p.sources.map((s, i) => `[${i + 1}] ${[s.title, s.publisher, s.url].filter(Boolean).join(', ')}`).join('\n')}`].join('\n\n');
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); let files = 0, chapters = 0;
  for (const slug of fs.readdirSync(SRC).filter((d) => fs.statSync(path.join(SRC, d)).isDirectory())) for (let a = 1; a <= 20; a += 5) {
    const got = [];
    for (let n = a; n < a + 5; n++) { const f = path.join(SRC, slug, `part-${pad(n)}.json`); if (fs.existsSync(f) && !(await check(slug, pad(n), false)).bad.length) got.push(JSON.parse(fs.readFileSync(f, 'utf8'))); }
    const want = slug === 'rockets' && a === 1 ? 1 : slug === 'vaccines' && a === 6 ? 4 : 5; if (got.length < want) continue; // only finished groups
    const mine = notes.filter((l) => { const m = l.match(/^- ([a-z-]+) (\d+)(?:-(\d+))?/); return m && m[1] === slug && +m[2] <= a + 4 && +(m[3] || m[2]) >= a; });
    fs.writeFileSync(path.join(OUT, `${slug} ${pad(got[0].n)}-${pad(got.at(-1).n)}.txt`), [HOW, `STORY: ${slug}`, `NOT SURE ABOUT\n${mine.join('\n') || '(nothing listed)'}`, ...got.map(text)].join('\n\n') + '\n');
    files++; chapters += got.length;
  }
  console.log(`${files} files, ${chapters} chapters`);
})();
