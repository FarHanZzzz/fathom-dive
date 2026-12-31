# Fathom

Open index.html in a browser or run `npm start` with Node 22 and open http://127.0.0.1:4178/. All of the assets used during play are included. The browser saves daily and free play separately on the current origin. For an offline edition in one file, run `node tools/export.mjs` and open Fathom.html.

Press Start dive to start the 30 second clock. Click a completion to fill in an answer or press Tab to accept the first suggestion. Submit with Dive or Enter. Each question has a saved deadline. Refreshing does not reset it. The player chooses when to start the next question. Daily dives reset at midnight UTC. The game randomly chooses prompts per browser, avoids recently shown prompts, and saves the current question until answered, skipped or expired. Separate browsers can see some of the same prompts.

Each dive has five questions. A correct answer earns 100, 150 or 200 metres depending on the number of letters in the main name. For example, a fish answer that belongs to the shark family can open a shark question. When a more specific group isn't available, a letter from the accepted name shapes a question from the selected collection. The last stage of each ordinary topic dive uses the English dictionary. Free play also offers five word challenges in any of 60 language editions. Use the language selector and choose Play word challenge. The instructions are in English. All word challenges use a minimum length and allow longer answers. Missing entries can be retried. Skips earn zero.

## Portrait quizzes

Choose Free play, then Models or Adult Performers (18+). These two opt-in collections each have eight people. Five different people appear in each dive. Type a full public name. Case, spaces and accents are optional. First-name suggestions come from the category roster. Skips and timeouts reveal the answer but earn no portrait. Five correct answers in one dive unlock a six-second silent video, with controls for replay. Select earned portraits on the results page for larger views and credits.

The 18+ confirmation is self-declared. All images are clothed photos of adults. These modes are excluded from the daily and mixed question pools. Media is served locally, with no API key or tracking. The images retain their individual Creative Commons licenses in SOURCES.txt. The two original videos can optionally be rebuilt with Python, Pillow, imageio-ffmpeg, Arial Bold and Georgia Bold using `python tools/reel.py`.

## How to add answers

1. Open data/topics.txt to find the eight digit topic key. Keep leading zeros. The final column lists narrower topics. These keys are noun synset offsets from WordNet 3.0.
2. Edit data/words.csv, one line per entry. The columns are topic ID, main label, optional aliases separated by a vertical bar, source, and license. Use plain UTF-8 fields without embedded commas or quotes. Use CC0 for contributed data that can be released that way. The special topic `word` adds a word to the English spelling rounds. Those rounds accept single words made from a–z. This example adds a fruit.
   
   ```csv
   07705931,star fruit,starfruit|carambola,local,CC0
   ```
3. Run `npm run pack` and reload the game. A changed content version starts a new run. Run the export command again to update the standalone copy.

## Sources and tools

- Run `node tools/languages.mjs` to fetch the world word lists and the additional English word bank. The downloader caches downloaded files in ../work/fathom-lexicons. Every language can be used offline in the standalone export. The website requests individual language files as needed.
- The optional dictionary lookup uses the Free Dictionary API for English and Wiktionary for additional languages. See SOURCES.txt for data credits and licenses.

- `npm run facts -- Q89` fetches an English Wikidata item directly into data/review/Q89.json. Q89 is an apple. Read the label, aliases, and classification before adding an appropriate row to words.csv. The example row uses the alias “apple fruit”. More IDs can be supplied separated by spaces. The fetcher needs internet access. [Wikidata structured data](https://www.wikidata.org/wiki/Wikidata:Licensing) is CC0.
- `npm run dictionary` refreshes the single word index and data/data.noun from the [WordNet 3.0 archive](https://wordnetcode.princeton.edu/3.0/WNdb-3.0.tar.gz). It uses curl and tar and checks the archive hash. Alternatively supply a local copy with `npm run dictionary -- path/to/WNdb-3.0.tar.gz`. Run `npm run pack` afterwards. The files included here already contain the dictionary and source noun data. The project processes dictionary relationships locally and does not need an AI model or API key.
- `tools/pack.mjs` follows noun descendants, groups synonyms, gives curated additions priority and writes pack.js. The imported taxonomy has some broad, historical and uncommon meanings. It can miss real answers and accept surprising ones. Review coverage before a competitive event. The run is for personal play and the local data is inspectable.
- For static hosting, include index.html, the root JS, CSS, SVG, WOFF2, PNG and TXT files, the lexicons folder and LICENSE. The repository uses no runtime packages. The optional npm dependency provides the font for developers.

## Licenses

The game code and submarine illustration are under the MIT license in LICENSE. Original entries contributed in data/words.csv are released under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). WordNet 3.0 data in data/data.noun, english.js and pack.js retains Princeton University's terms in WORDNET-LICENSE.txt. Nunito is under the SIL Open Font License in NUNITO-LICENSE.txt. Retain all notices with redistributed copies.
