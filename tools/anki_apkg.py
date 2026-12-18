#!/usr/bin/env python3
"""Package the study decks (study/anki/deck*.json, built by tools/anki_build.js) as Anki .apkg files.

Two note types:
  * Basic (recall): a question, then the answer.
  * Multiple choice: four buttons, shuffled each time. Only the first tap counts. A right answer turns green and has a
    chance (REWARD_CHANCE) to show the reward image, for example the barcode that unlocks your phone's fun apps.
    A wrong answer turns red and shows the right one in green. Grade yourself as usual after "Show answer".
The cards keep the order of the deck file in Anki's new-card queue.

Usage:
  pip install genanki
  python3 tools/anki_apkg.py [--reward path/to/image.png] [--chance 0.25] [deck01-the-map.json ...]

The reward image is not kept in git: put it at study/anki/media/reward.png (the folder is ignored) or pass --reward.
The .apkg files are written next to the deck files and are ignored by git too, because they contain the image.
"""
import argparse
import glob
import json
import os
import shutil
import tempfile

import genanki

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
DECK_DIR = os.path.join(ROOT, 'study', 'anki')
# a leading underscore: Anki keeps a media file that only a template uses (its "unused media" check skips these)
MEDIA_NAME = '_dsm-reward.png'

CSS = """
.card { font-family: arial, sans-serif; font-size: 20px; text-align: center; color: #1b1b1b; background: #fff; }
.q { margin: 12px 4px 16px; }
.choices { display: flex; flex-direction: column; gap: 8px; max-width: 560px; margin: 0 auto; }
.choice { font-size: 17px; padding: 12px 10px; border: 2px solid #8a8fa3; border-radius: 10px; background: #f4f5f9;
  color: #1b1b1b; cursor: pointer; text-align: left; }
.choice.right { background: #c9f2cf; border-color: #2e8b3e; }
.choice.wrong { background: #f8c9c9; border-color: #b3261e; }
.choice.locked { cursor: default; }
.verdict { margin: 12px 0 4px; font-weight: bold; }
.reward { margin-top: 14px; }
.reward .rw { font-weight: bold; color: #2e8b3e; margin-bottom: 6px; }
.reward img { max-width: 100%; }
.expl { margin-top: 10px; }
.night_mode .choice, .nightMode .choice { background: #2a2c33; color: #eee; border-color: #6c7180; }
.night_mode .choice.right, .nightMode .choice.right { background: #1f4d28; }
.night_mode .choice.wrong, .nightMode .choice.wrong { background: #5a1f1c; }
.night_mode .reward img, .nightMode .reward img { background: #fff; padding: 6px; }
"""

# The script reads the hidden fields, shuffles the choices (front side) or restores the pick (back side, marked by
# #dsm-back, which the back template puts before the front side). It is ES5, for older phone webviews.
MC_SCRIPT = r"""
<script>
(function () {
  var CHANCE = __CHANCE__;
  function run() {
    var box = document.getElementById('dsm-choices');
    if (!box || box.getAttribute('data-done')) return;
    box.setAttribute('data-done', '1');
    var text = function (id) { var e = document.getElementById(id); return e ? (e.textContent || '').replace(/^\s+|\s+$/g, '') : ''; };
    var opts = text('dsm-data').split('||').map(function (s) { return s.replace(/^\s+|\s+$/g, ''); }).filter(function (s) { return s; });
    var answer = text('dsm-answer');
    var key = 'dsm:' + text('dsm-q').slice(0, 120);
    var isBack = !!document.getElementById('dsm-back');
    var store = {
      get: function () { try { var v = sessionStorage.getItem(key); if (v) return JSON.parse(v); } catch (e) {} return (window.__dsm || {})[key] || null; },
      set: function (v) { try { sessionStorage.setItem(key, JSON.stringify(v)); } catch (e) {} window.__dsm = window.__dsm || {}; window.__dsm[key] = v; }
    };
    var st = isBack ? store.get() : null;
    var order = st && st.order && st.order.length === opts.length ? st.order : null;
    if (!order) {
      order = opts.slice();
      for (var i = order.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = order[i]; order[i] = order[j]; order[j] = t; }
    }
    var buttons = [];
    var verdict = document.getElementById('dsm-verdict'), reward = document.getElementById('dsm-reward');
    function show(pick, won) {
      for (var k = 0; k < buttons.length; k++) {
        var b = buttons[k], v = b.getAttribute('data-v');
        b.className = 'choice locked' + (v === answer ? ' right' : v === pick ? ' wrong' : '');
      }
      if (verdict) verdict.textContent = pick === null ? '' : pick === answer ? 'Right!' : 'Not quite.';
      if (reward) reward.style.display = won ? 'block' : 'none';
    }
    for (var n = 0; n < order.length; n++) {
      var b = document.createElement('button');
      b.className = 'choice'; b.setAttribute('data-v', order[n]); b.textContent = order[n];
      b.onclick = function () {
        if (box.getAttribute('data-locked')) return;
        box.setAttribute('data-locked', '1');
        var pick = this.getAttribute('data-v'), won = pick === answer && Math.random() < CHANCE;
        store.set({ order: order, pick: pick, won: won });
        show(pick, won);
      };
      buttons.push(b); box.appendChild(b);
    }
    if (isBack) { box.setAttribute('data-locked', '1'); show(st ? st.pick : null, !!(st && st.won)); }
    else store.set({ order: order, pick: null, won: false });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  setTimeout(run, 0);
})();
</script>
"""

MC_FRONT = """
<div class="q" id="dsm-q">{{Question}}</div>
<div class="choices" id="dsm-choices"></div>
<div class="verdict" id="dsm-verdict"></div>
<div class="reward" id="dsm-reward" style="display:none"><div class="rw">REWARD!</div><img src="%s"></div>
<div id="dsm-data" style="display:none">{{Choices}}</div>
<div id="dsm-answer" style="display:none">{{Answer}}</div>
""" % MEDIA_NAME

BASIC = genanki.Model(
    1607392319, 'DSM-5-TR Differentials (Basic)',
    fields=[{'name': 'Front'}, {'name': 'Back'}],
    templates=[{'name': 'Card 1', 'qfmt': '{{Front}}', 'afmt': '{{FrontSide}}<hr id="answer">{{Back}}'}],
    css=CSS)


def mc_model(chance):
    return genanki.Model(
        1607392320, 'DSM-5-TR Differentials (Multiple choice)',
        fields=[{'name': 'Question'}, {'name': 'Choices'}, {'name': 'Answer'}, {'name': 'Explanation'}],
        templates=[{'name': 'Card 1',
                    'qfmt': MC_FRONT + MC_SCRIPT.replace('__CHANCE__', repr(chance)),
                    'afmt': '<div id="dsm-back"></div>{{FrontSide}}<hr id="answer"><div class="expl"><b>{{Answer}}</b><br>{{Explanation}}</div>'}],
        css=CSS)


def deck_id(name):
    """A fixed id from the deck's name (FNV-1a), so a rebuilt deck imports over the old one."""
    h = 2166136261
    for ch in name.encode('utf-8'):
        h = ((h ^ ch) * 16777619) & 0xFFFFFFFF
    return 1_000_000_000 + h % 1_000_000_000


def build(path, reward, chance):
    with open(path, encoding='utf-8') as f:
        spec = json.load(f)
    name, cards = spec['deck'], spec['cards']
    deck, mc = genanki.Deck(deck_id(name), name), mc_model(chance)
    for i, c in enumerate(cards):
        if c['kind'] == 'mc':
            note = genanki.Note(model=mc, fields=[c['question'], ' || '.join(c['choices']), c['answer'], c['explanation']],
                                tags=c['tags'], guid=genanki.guid_for(name, c['question']), due=i)
        else:
            # guidKey: a card's first front text, so a reworded card updates in place (keeping its reviews)
            note = genanki.Note(model=BASIC, fields=[c['front'], c['back']], tags=c['tags'], guid=genanki.guid_for(name, c.get('guidKey', c['front'])), due=i)
        deck.add_note(note)  # due: the position in the new-card queue, in file order
    pkg = genanki.Package(deck)
    if reward:
        tmp = tempfile.mkdtemp()
        shutil.copy(reward, os.path.join(tmp, MEDIA_NAME))
        pkg.media_files = [os.path.join(tmp, MEDIA_NAME)]
    out = os.path.splitext(path)[0] + '.apkg'
    pkg.write_to_file(out)
    return out, len(cards), sum(c['kind'] == 'mc' for c in cards)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--reward', default=os.path.join(DECK_DIR, 'media', 'reward.png'), help='reward image (png or jpg)')
    ap.add_argument('--chance', type=float, default=0.25, help='chance that a right answer shows the reward (0 to 1)')
    ap.add_argument('decks', nargs='*')
    a = ap.parse_args()
    reward = a.reward if os.path.exists(a.reward) else None
    if not reward:
        print('No reward image at %s: the decks are built without it.' % a.reward)
    decks = [os.path.join(DECK_DIR, d) for d in a.decks] or sorted(glob.glob(os.path.join(DECK_DIR, 'deck*.json')))
    for d in decks:
        out, n, m = build(d, reward, a.chance)
        print('%s: %d cards (%d multiple choice, reward chance %d%% on a right answer)' % (os.path.relpath(out, ROOT), n, m, round(a.chance * 100)))


if __name__ == '__main__':
    main()
