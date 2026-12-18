# Anki decks: DSM-5-TR differential diagnosis

Study decks built from this game's study data. The plan for all 20 decks is in [OUTLINE.md](OUTLINE.md).

## Decks so far

| File | Deck | Cards |
|---|---|---|
| `deck01-the-map.txt` | 01 The map: the 21 chapters, and where commonly misplaced disorders live | 65 |

## Import into Anki

1. In Anki, choose **File > Import** and select the deck file.
2. The file tells Anki its settings (tab-separated, note type Basic, deck name, tags in column 3), so you can import
   as it is. Check that the note type is **Basic** and the deck is **DSM-5-TR Differentials::01 The map**.
3. Choose **Import**.

The file headers need Anki 2.1.55 or later. On an older Anki, set the separator to Tab, allow HTML, and map the
three columns to Front, Back and Tags yourself.

## Tags

- `deck01`, `deck02`, ...: the deck in the plan.
- `chapter::...`: the DSM chapter.
- `type::...`: the kind of card (`chapter_contents`, `placement`, ...).
- `source::game` or `source::synthmind`: where the content comes from.
- `draft`: the content comes from a draft table that is not yet checked against the DSM-5-TR. Check these cards
  against the book.
- `adult`: the adult (sexual and paraphilic) chapters.

## Rebuild

`node tools/anki_build.js` rebuilds every deck from `src/data/`. Re-importing a rebuilt file into Anki updates the
cards with the same front side.

## Sources

- This game's study tables, criteria and cases (`src/data/`). The short notes are in our own words, as a study aid.
- [synthmind](https://github.com/JakeSeegers/synthmind) by Buğra Ayan, MIT License (used from deck 4 on).
