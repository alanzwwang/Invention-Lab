// Builds the Advanced Edition: adult-src/<slug>/part-NN.json -> adult/data/<slug>.js, library.js and exam.js.  node tools/build-adult.cjs
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), check = require('./check-adult.cjs');
const ORDER = ['printing-press', 'telescope', 'steam-engine', 'railways', 'electricity', 'telephone', 'photography', 'automobile', 'airplane', 'rockets', 'vaccines', 'computer', 'internet', 'smartphone'];
const BLURB = {
  'printing-press': 'Movable type, the economics of the book trade, censorship, copyright and the industrial and digital press.',
  telescope: 'Optics, instrument design and observational method, from the Dutch patents to segmented mirrors and interferometry.',
  'steam-engine': 'Thermodynamics, metallurgy, patents and industrial organisation in the age of steam.',
  railways: 'Track, traction, signalling, finance and the state: the engineering and political economy of rail.',
  electricity: 'Electromagnetism, generation, grids and lighting, with the business history that shaped them.',
  telephone: 'Transducers, switching, network economics and regulated monopoly.',
  photography: 'Photochemistry, optics, cinema and image sensors, and the evidential status of the photograph.',
  automobile: 'Engines, mass production, safety regulation, emissions and electrification.',
  airplane: 'Aerodynamics, propulsion, certification and the organisation of commercial aviation.',
  rockets: 'Propulsion, orbital mechanics, programme management and the politics of spaceflight.',
  vaccines: 'Immunology, trials, manufacture and public health policy.',
  computer: 'Computation, architecture, semiconductors, software and the industry that grew around them.',
  internet: 'Packet switching, protocols, governance, security and platform economics.',
  smartphone: 'Radio, batteries, displays, systems on a chip and mobile software markets.',
};
// Shown on the course page.
const NOTE = { rockets: { text: 'Chapters 1 to 4 are only available in family mode.', link: '../deep.html#/rockets/1', open: 'Open chapter 1 in family mode' }, vaccines: { text: 'Chapter 8 is only available in family mode.', link: '../deep.html#/vaccines/8', open: 'Open chapter 8 in family mode' } };
const pad = (n) => String(n).padStart(2, '0'), words = (s) => String(s || '').split(/\s+/).filter(Boolean).length;
(async () => {
  global.window = {}; const OUT = path.join(R, 'adult', 'data'); fs.mkdirSync(OUT, { recursive: true });
  const lib = [], exam = [], bad = [];
  for (const slug of ORDER) {
    require(path.join(R, 'deep', 'data', slug + '.js')); const kid = window.DEEP_STORIES[slug], chapters = [];
    for (let n = 1; n <= 20; n++) {
      const f = path.join(R, 'adult-src', slug, `part-${pad(n)}.json`); if (!fs.existsSync(f)) continue;
      const r = await check(slug, pad(n), false); if (r.bad.length) { bad.push(`${slug} ${pad(n)}: ${r.bad.join('; ')}`); continue; }
      const p = JSON.parse(fs.readFileSync(f, 'utf8')), k = kid.parts.find((x) => x.n === n);
      chapters.push({ n, title: p.title, when: p.when, abstract: p.abstract, sections: p.sections, terms: p.terms, check: p.check, discussion: p.discussion, sources: p.sources, photos: (k ? k.photos : []).map((x) => ({ ...x, src: '../' + x.src })), words: r.words + words(p.abstract) });
      p.check.forEach((c) => exam.push({ s: slug, n, ...c }));
    }
    fs.writeFileSync(path.join(OUT, slug + '.js'), `/* Built by tools/build-adult.cjs from adult-src/${slug}. */\n(window.ADULT = window.ADULT || {})[${JSON.stringify(slug)}] = ${JSON.stringify({ slug, title: kid.title, blurb: BLURB[slug], chapters })};\n`);
    lib.push({ slug, title: kid.title, blurb: BLURB[slug], note: NOTE[slug], words: chapters.reduce((t, c) => t + c.words, 0), cover: '../' + ((kid.parts.find((p) => p.photos.length) || {}).photos || [{}])[0].src, toc: chapters.map((c) => [c.n, c.title, c.when, c.words]) });
  }
  fs.writeFileSync(path.join(OUT, 'library.js'), `/* Built by tools/build-adult.cjs. */\nwindow.ADULT_LIB = ${JSON.stringify(lib)};\n`);
  fs.writeFileSync(path.join(OUT, 'exam.js'), `/* Built by tools/build-adult.cjs. */\nwindow.ADULT_EXAM = ${JSON.stringify(exam)};\n`);
  console.log(`chapters: ${lib.reduce((t, s) => t + s.toc.length, 0)}/280, words: ${lib.reduce((t, s) => t + s.words, 0).toLocaleString('en-US')}, exam questions: ${exam.length}`);
  if (bad.length) console.log('LEFT OUT (need fixing):\n' + bad.join('\n'));
})();
