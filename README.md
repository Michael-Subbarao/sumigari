# Sumigari: The Ink Hunter

A vampire hunting game that teaches kanji, hiragana and katakana. What you learn, you paint as spells.

This repository holds the current game files. The Android app reads them from here to update itself:

- `latest.json` lists every file with its SHA-256 and the release number.
- `latest.sig` is a signature of that list. The app refuses files that do not match it.
- `www/` holds the game. Open `www/index.html` through any web server to play in a browser.

Please do not edit these files by hand, because the signature would no longer match.

## Credits

- Stroke data: [KanjiVG](https://kanjivg.tagaini.net) by Ulrich Apel, CC BY-SA 3.0.
- Readings and meanings: KANJIDIC and JMdict by the [EDRDG](https://www.edrdg.org), CC BY-SA 4.0.
- Deck levels and most example words: [Jonathan Waller's JLPT lists](https://www.tanos.co.uk/jlpt/).
- Fonts: Yuji Boku and Kaisei Tokumin, SIL Open Font License (texts in `www/fonts`).

The stroke and dictionary files in `www/js` (`kanji-data.js` and `deck*.js`) stay under those CC BY-SA licences.
