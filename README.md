# Pocket Spanish

A phone phrasebook of Spanish for Spain, with the words and habits you'll meet around Málaga. It is one web page that works with no signal once it has been opened.

- `index.html` is the whole page. Phrases are in the `BOOK` list, as `[Spanish, English, how it sounds, note, extra search words]`. The buttons at the top are in `QUICK`.
- `sw.js` saves the page on the device. Changes to `index.html` reach people by themselves the next time they open it with a signal.
- To change a font or an icon, give the new file a new name and update it in `index.html`, `manifest.webmanifest` and `sw.js`.

The fonts are Sansita and Asap, used under the SIL Open Font License (see `fonts/`).
