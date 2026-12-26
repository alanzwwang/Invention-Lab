# Invention Lab 🔧

**Version:** V.6.8.2

<!-- WHATS-NEW:README:START -->
## 🆕 What's New in V.6.8.2

- NEW!!! Adult Mode: a whole Advanced Edition of the 14 Deep Dive stories. Use the switch at the top right
- 275 brand-new, harder chapters with more than 1 million words
- Tables, equations and a list of sources in the chapters
- A catalogue and an assessment to test yourself
- Family mode is still here: switch back any time

### Earlier updates

- **V.1.3.0:** This What's New pop-up
- **V.1.2.0:** All 280 Deep Dive chapters fact-checked, Discovering an invention now takes 5 minutes of reading (no more button spamming!), Chapters count as read after 5 minutes, Version badge on the pages

_When you open it, a What's New pop-up shows this once per version. Add `?whatsnew` to the address to see it again._
<!-- WHATS-NEW:README:END -->

A giant educational website about the inventions that changed the world.

- **The Lab:** 140 inventions with facts, quizzes, a timeline, games and three reading levels (Kid / Explorer / Expert).
- **The Deep Dive Library:** 14 huge stories (printing press, telescope, steam engine, railways, electricity, telephone, photography, automobile, airplane, rockets, vaccines, computer, internet, smartphone), each with 20 chapters. That's more than a million words, with photos and sources for every chapter.
- **Adult Mode (Advanced Edition):** 275 longer, harder chapters about the same 14 stories, with more than 1 million words of their own. The facts have not had a separate fact-check yet, so use the sources in each chapter. Rockets chapters 1 to 4 and Vaccines chapter 8 are only in family mode.

Play it live at **https://alanwang.info/inventions/**

## Run it yourself
Just open `index.html` in a browser. No build step needed.

## Folders
- `index.html`, `style.css`, `script.js`: the main Lab
- `deep.html`, `deep.css`, `deep.js`: the Deep Dive reader
- `data/`: invention data and photo credits
- `deep/src/`: the story chapters (JSON); `deep/data/` is built from them
- `adult/`: Adult Mode; `adult-src/`: its chapters (`node tools/build-adult.cjs` builds them)
- `img/`: pictures (free-licence photos from Wikimedia Commons, credited in the site)
- `tools/`: scripts that rebuild the data (`node tools/build-deep.js .`)
