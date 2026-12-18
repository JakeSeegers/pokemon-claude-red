#!/usr/bin/env python3
"""Package the study decks (study/anki/deck*.txt, built by tools/anki_build.js) as Anki .apkg files.

Each deck ends with a REWARD card that shows your reward image (for example, a barcode that unlocks your phone's fun
apps). Anki shows new cards in the order they were added, and the reward card is added last, so it only shows up
after every other new card in that deck has been seen.

Usage:
  pip install genanki
  python3 tools/anki_apkg.py [--reward path/to/image.png] [deck01-the-map.txt ...]

The reward image is not kept in git: put it at study/anki/media/reward.png (the folder is ignored) or pass --reward.
The .apkg files are written next to the deck files and are ignored by git too, because they contain the image.
"""
import argparse
import glob
import os
import shutil
import tempfile

import genanki

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
DECK_DIR = os.path.join(ROOT, 'study', 'anki')
MEDIA_NAME = 'dsm-reward.png'

# fixed ids, so re-importing a rebuilt deck updates it instead of making a copy
MODEL = genanki.Model(
    1607392319, 'DSM-5-TR Differentials (Basic)',
    fields=[{'name': 'Front'}, {'name': 'Back'}],
    templates=[{'name': 'Card 1', 'qfmt': '{{Front}}', 'afmt': '{{FrontSide}}<hr id="answer">{{Back}}'}],
    css='.card { font-family: arial; font-size: 20px; text-align: center; color: black; background-color: white; }'
        ' img { max-width: 100%; }')


def read_deck(path):
    """Return (deck name, [(front, back, tags)]) from a deck file with Anki's import headers."""
    name, cards = os.path.basename(path), []
    with open(path, encoding='utf-8') as f:
        for line in f:
            line = line.rstrip('\n')
            if line.startswith('#deck:'):
                name = line[len('#deck:'):]
            elif line and not line.startswith('#'):
                front, back, tags = line.split('\t')
                cards.append((front, back, tags.split()))
    return name, cards


def deck_id(name):
    """A fixed id from the deck's name (FNV-1a), so a rebuilt deck imports over the old one."""
    h = 2166136261
    for ch in name.encode('utf-8'):
        h = ((h ^ ch) * 16777619) & 0xFFFFFFFF
    return 1_000_000_000 + h % 1_000_000_000


def build(path, reward):
    name, cards = read_deck(path)
    deck = genanki.Deck(deck_id(name), name)
    deck_tag = next((t for t in cards[0][2] if t.startswith('deck')), 'deck')
    for i, (front, back, tags) in enumerate(cards):
        # due: the position in the new-card queue, in file order
        deck.add_note(genanki.Note(model=MODEL, fields=[front, back], tags=tags, guid=genanki.guid_for(name, front), due=i))
    media = []
    if reward:
        img = '<img src="%s">' % MEDIA_NAME
        front = ('<b>REWARD</b><br>You have seen every new card in<br><i>%s</i>.<br><br>%s' % (name.split('::')[-1], img))
        back = 'Scan it to unlock your fun features. Well done!'
        # added last, with the last position: it can only come after every other new card in this deck
        deck.add_note(genanki.Note(model=MODEL, fields=[front, back], tags=[deck_tag, 'type::reward'],
                                   guid=genanki.guid_for(name, 'REWARD'), due=len(cards) + 1000))
        tmp = tempfile.mkdtemp()
        shutil.copy(reward, os.path.join(tmp, MEDIA_NAME))
        media = [os.path.join(tmp, MEDIA_NAME)]
    out = os.path.splitext(path)[0] + '.apkg'
    pkg = genanki.Package(deck)
    pkg.media_files = media
    pkg.write_to_file(out)
    return out, len(cards), bool(reward)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--reward', default=os.path.join(DECK_DIR, 'media', 'reward.png'), help='reward image (png or jpg)')
    ap.add_argument('decks', nargs='*')
    a = ap.parse_args()
    reward = a.reward if os.path.exists(a.reward) else None
    if not reward:
        print('No reward image at %s: building the decks without a reward card.' % a.reward)
    decks = [os.path.join(DECK_DIR, d) for d in a.decks] or sorted(glob.glob(os.path.join(DECK_DIR, 'deck*.txt')))
    for d in decks:
        out, n, r = build(d, reward)
        print('%s: %d cards%s' % (os.path.relpath(out, ROOT), n, ' + reward card' if r else ''))


if __name__ == '__main__':
    main()
