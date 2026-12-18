# Anki decks: DSM-5-TR differential diagnosis

Study decks built from this game's study data. The plan for all 20 decks is in [OUTLINE.md](OUTLINE.md).

## Decks so far

| File | Deck | Cards |
|---|---|---|
| `deck01-the-map.txt` / `.apkg` | 01 The map: the 21 chapters, and where commonly misplaced disorders live | 65 + reward |

## Reward card

Each `.apkg` deck ends with a **REWARD** card that shows your reward image (for example, the barcode that unlocks
your phone's fun apps). It is the last new card in the deck, so it shows up only after you have seen every other new
card in it. Two things keep it last:

- Anki's new-card order must stay in the order added. This is the default (Deck options > Display order: new card
  gather order **Deck**, sort order **Order gathered** or **Card type, then order gathered**). A **random** order
  would break it.
- Import each deck into its own deck (the files already name one).

After it shows, it comes back in reviews like any card. Press **Easy** to see it rarely, or suspend it.

To build the packages: put your image at `study/anki/media/reward.png` (this folder is ignored by git), then run
`pip install genanki` and `python3 tools/anki_apkg.py`. The `.apkg` files are ignored by git too, because they contain
the image.

## Import into Anki

**With the reward card:** open the `.apkg` file (or choose **File > Import** and select it). That is all.

**Without it (text file):**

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

`node tools/anki_build.js` rebuilds every deck from `src/data/`, then `python3 tools/anki_apkg.py` packages them. Re-importing a rebuilt file into Anki updates the
cards with the same front side.

## Sources

- This game's study tables, criteria and cases (`src/data/`). The short notes are in our own words, as a study aid.
- [synthmind](https://github.com/JakeSeegers/synthmind) by Buğra Ayan, MIT License (used from deck 4 on).
