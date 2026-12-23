# Anki decks: DSM-5-TR differential diagnosis

Study decks built from this game's study data. The plan for all 20 decks is in [OUTLINE.md](OUTLINE.md).

## Decks so far

| File | Deck | Cards |
|---|---|---|
| `deck01-the-map.json` → `.apkg` | 01 The map: the 21 chapters, and where commonly misplaced disorders live | 65 (44 multiple choice, 21 recall: name any two disorders of a chapter) |
| `deck02-core-pictures.json` → `.apkg` | 02 Core pictures: the 25 most common disorders, from a short picture of a person | 50 (25 multiple choice, 25 recall: name one core feature) |

## Two kinds of card

- **Multiple choice**: four buttons, shuffled each time. Only your **first tap** counts; the buttons then lock. A
  right answer turns green, and has a **1 in 4 chance** to show your **reward image** (for example, the barcode that
  unlocks your phone's fun apps). A wrong answer turns red, shows the right one in green, and never shows the reward.
  Then tap **Show answer** for the explanation, and grade yourself as usual (**Good** if you got it right).
- **Recall** (basic): the question, then the answer. No reward: these train recall, which choosing from a list does not.

Each deck mixes the two, chapter by chapter, so reward chances come from the first few minutes. The rewards work on
reviews too, not only on new cards.

**Recommended deck options** (Deck options > Display order): new/review order **Show after reviews**, so you clear your
reviews before the new cards that can unlock. Keep the new-card sort order in the order added (not random).

The script on the multiple-choice cards runs in Anki desktop, AnkiDroid and AnkiMobile. If a card shows no buttons,
your Anki app is not running the script: tell us which app and version.

## Import into Anki

Open the `.apkg` file (or choose **File > Import** and select it).

To build the packages: put your reward image at `study/anki/media/reward.png` (ignored by git), then run
`node tools/anki_build.js`, `pip install genanki` and `python3 tools/anki_apkg.py` (`--chance 0.25` sets the reward
chance). The `.apkg` files are ignored by git too, because they contain the image. Re-importing a rebuilt package
updates the cards.

## Tags

- `deck01`, `deck02`, ...: the deck in the plan.
- `chapter::...`: the DSM chapter.
- `type::...`: the kind of card (`chapter_contents`, `placement`, ...).
- `source::game` or `source::synthmind`: where the content comes from.
- `draft`: the content comes from a draft table that is not yet checked against the DSM-5-TR. Check these cards
  against the book.
- `adult`: the adult (sexual and paraphilic) chapters.

## Sources

- This game's study tables, criteria and cases (`src/data/`). The short notes are in our own words, as a study aid.
- [synthmind](https://github.com/JakeSeegers/synthmind) by Buğra Ayan, MIT License (used from deck 4 on).
