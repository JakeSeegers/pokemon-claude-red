#!/usr/bin/env node
// Builds the Anki study decks in study/anki/ from the game's study data (see study/anki/OUTLINE.md).
// Usage: node tools/anki_build.js            (all decks that exist so far)
//
// Output: one JSON file per deck (study/anki/deckNN-*.json), which tools/anki_apkg.py packages for Anki. Two kinds of
// card: { kind: 'basic', front, back, tags } (recall) and { kind: 'mc', question, choices, answer, explanation, tags }
// (multiple choice: a right first pick can show the reward image). Cards stay in this order in Anki.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'study', 'anki');

// ---------------- the game's data (plain browser scripts that fill window.G) ----------------
global.window = global; global.G = {};
for (const f of ['src/data/dxcases.js', 'src/data/dxcases_more.js', 'src/data/dxcriteria.js', 'src/data/dxplans.js'])
  eval(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const TABLES = G.DX_TABLES.concat(G.DX_ADULT_TABLES || []);
// a table's diagnoses, named as the game names them (a copy of memberName in src/game/dxcases.js: a trailing note goes)
function memberName(t, m) {
  let n = m.replace(/\.\s.*$/, '').replace(/\s*\([^)]*\)\s*$/, '').trim();
  if (t.id === '3.16.2') n += ' Neurocognitive Disorder';
  if (t.id === '3.18.1') n += ' Disorder';
  return n;
}
const namesOf = t => t.members ? t.members.map(m => memberName(t, m)) : [t.name];
const chapterOf = name => { const t = TABLES.find(x => namesOf(x).includes(name) || x.name === name); return t ? t.group : null; };
const draftOf = name => { const t = TABLES.find(x => namesOf(x).includes(name) || x.name === name); return !!(t && t.draft); };
const CHAPTERS = [...new Set(TABLES.map(t => t.group))];

// ---------------- writing a deck ----------------
const tag = s => String(s).replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '');
function writeDeck(file, deckName, cards) {
  for (const c of cards) {
    if (c.kind !== 'mc') continue;
    if (c.choices.length !== 4 || new Set(c.choices).size !== 4 || !c.choices.includes(c.answer)) throw new Error(file + ': bad choices for ' + c.question);
    if (c.choices.some(x => x.includes('||'))) throw new Error(file + ': "||" in a choice');
  }
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, file), JSON.stringify({ deck: deckName, cards }, null, 1) + '\n');
  return cards.length;
}
// chapters in DSM order (by the chapter number in the table ids)
const chapterNo = ch => Math.min(...TABLES.filter(t => t.group === ch).map(t => +String(t.id).split('.')[1]));
const CH_ORDER = CHAPTERS.slice().sort((a, b) => chapterNo(a) - chapterNo(b));

// ---------------- Deck 1: The map ----------------
// (a) For each chapter: what it contains (from the game's tables).
// (b) Where commonly misplaced disorders live. The notes are short, in our own words; the chapter itself is checked
//     against the game's data, so a card can never name a chapter the tables disagree with.
const PLACEMENT = [
  ['PTSD', 'Moved out of the anxiety chapter in DSM-5: an exposure to a traumatic event is required.'],
  ['Acute Stress Disorder', 'Lives next to PTSD: 3 days to 1 month after the event.'],
  ['Adjustment Disorder', 'A stressor is required, so it sits with trauma- and stressor-related disorders.'],
  ['Prolonged Grief Disorder', 'Added in DSM-5-TR, in the trauma- and stressor-related chapter.'],
  ['Reactive Attachment Disorder', 'Caused by insufficient care in early childhood, so it sits with the stressor-related disorders.'],
  ['Obsessive-Compulsive Disorder', 'Has its own chapter since DSM-5; it is no longer an anxiety disorder.'],
  ['Body Dysmorphic Disorder', 'Repetitive checking or comparing puts it in the obsessive-compulsive chapter, not the somatic one.'],
  ['Hoarding Disorder', 'A separate diagnosis since DSM-5, in the obsessive-compulsive chapter.'],
  ['Trichotillomania (Hair-Pulling Disorder)', 'A body-focused repetitive behavior: obsessive-compulsive chapter, not impulse control.'],
  ['Excoriation (Skin-Picking) Disorder', 'New in DSM-5, next to trichotillomania in the obsessive-compulsive chapter.'],
  ['Separation Anxiety Disorder', 'No longer limited to childhood: an anxiety disorder that adults can have too.'],
  ['Selective Mutism', 'Classed as an anxiety disorder: the silence comes from fear in social settings.'],
  ['Agoraphobia', 'A diagnosis of its own since DSM-5, apart from panic disorder.'],
  ['Illness Anxiety Disorder', 'Despite the name, it sits in the somatic symptom chapter.'],
  ['Disruptive Mood Dysregulation Disorder', 'Despite "disruptive" in the name, it is a depressive disorder (chronic irritability).'],
  ['Premenstrual Dysphoric Disorder', 'A full diagnosis in the depressive chapter since DSM-5.'],
  ['Persistent Depressive Disorder', 'Joins chronic major depression and dysthymia, in the depressive chapter.'],
  ['Bipolar I Disorder', 'DSM-5 split the old mood chapter: bipolar disorders have their own chapter.'],
  ['Cyclothymic Disorder', 'Hypomanic and depressive symptoms for 2 years without full episodes: bipolar chapter.'],
  ['Gambling Disorder', 'The only behavioral addiction in the manual, in the substance-related and addictive chapter.'],
  ['Intermittent Explosive Disorder', 'An impulse-control disorder, in the disruptive, impulse-control and conduct chapter.'],
  ['Kleptomania', 'An impulse-control disorder, in the disruptive, impulse-control and conduct chapter.'],
  ['Pyromania', 'An impulse-control disorder, in the disruptive, impulse-control and conduct chapter.'],
  ['Antisocial Personality Disorder', 'Personality chapter, and also listed in the disruptive, impulse-control and conduct chapter.'],
  ['Schizotypal Personality Disorder', 'Personality chapter, and also listed first in the schizophrenia spectrum chapter.'],
  ['Attention-Deficit/Hyperactivity Disorder', 'Starts in childhood (several symptoms before age 12): neurodevelopmental.'],
  ['Autism Spectrum Disorder', 'Present from early development: neurodevelopmental.'],
  ["Tourette's Disorder", 'A tic disorder, among the motor disorders of the neurodevelopmental chapter.'],
  ['Specific Learning Disorder', 'Neurodevelopmental: reading, writing or math skills well below age, since school years.'],
  ['Pica', 'Eating non-food things: feeding and eating chapter, at any age.'],
  ['Avoidant/Restrictive Food Intake Disorder', 'Feeding and eating chapter; no body-image concern, unlike anorexia.'],
  ['Binge-Eating Disorder', 'A full diagnosis since DSM-5, in the feeding and eating chapter.'],
  ['Enuresis', 'Elimination disorders have their own chapter.'],
  ['Delirium', 'An acute disturbance of attention and awareness: neurocognitive chapter.'],
  ['Unspecified Catatonia', 'Catatonia is listed in the schizophrenia spectrum chapter, though it occurs with many conditions.'],
  ['Functional Neurological Symptom Disorder (Conversion Disorder)', 'Somatic symptom chapter.'],
  ['Factitious Disorder Imposed on Self', 'Somatic symptom chapter; malingering is not a mental disorder.'],
  ['Depersonalization/Derealization Disorder', 'Dissociative chapter.'],
  ['Narcolepsy', 'Sleep-wake chapter.'],
  ['Restless Legs Syndrome', 'A full diagnosis in the sleep-wake chapter.'],
  ['Nightmare Disorder', 'A parasomnia, in the sleep-wake chapter.'],
  ['Gender Dysphoria', 'Has its own chapter, apart from sexual dysfunctions and paraphilias.'],
  ['Tardive Dyskinesia', 'Listed with medication-induced movement disorders: an adverse effect, not a mental disorder.'],
  ['Malingering', 'Listed with other conditions that may be a focus of clinical attention: not a mental disorder.'],
];
// Wrong answers for the multiple-choice placement cards: for each chapter, the chapters it is most often confused with
// (in order of how tempting they are). A few cards get their own list: a disorder listed in two chapters must never have
// its second chapter as a "wrong" answer.
const CH = {
  A: 'Anxiety Disorders', T: 'Trauma- and Stressor-Related Disorders', O: 'Obsessive-Compulsive and Related Disorders',
  D: 'Depressive Disorders', B: 'Bipolar and Related Disorders', X: 'Dissociative Disorders', S: 'Somatic Symptom and Related Disorders',
  N: 'Neurodevelopmental Disorders', I: 'Disruptive, Impulse-Control, and Conduct Disorders', U: 'Substance-Related and Addictive Disorders',
  P: 'Personality Disorders', Z: 'Schizophrenia Spectrum and Other Psychotic Disorders', F: 'Feeding and Eating Disorders',
  E: 'Elimination Disorders', W: 'Sleep-Wake Disorders', C: 'Neurocognitive Disorders', G: 'Gender Dysphoria',
  M: 'Medication-Induced Movement Disorders and Other Adverse Effects of Medication', K: 'Other Conditions That May Be a Focus of Clinical Attention',
};
const CONFUSED = { T: 'AOXD', O: 'AIPS', A: 'TOSD', D: 'BIAT', B: 'DZPN', I: 'PNUO', U: 'IKCP', P: 'IZAO', Z: 'PBCX', N: 'IAEZ',
  F: 'OSEN', E: 'NFSW', C: 'ZMDW', S: 'AXKF', X: 'TZSA', W: 'CAND', G: 'SPND', M: 'CZOU', K: 'SPIU' };
const OWN_WRONG = {
  'Antisocial Personality Disorder': 'UZK', 'Schizotypal Personality Disorder': 'IAX', 'Body Dysmorphic Disorder': 'SFA',
  'Separation Anxiety Disorder': 'NTD', 'Selective Mutism': 'NTO', "Tourette's Disorder": 'OIM', 'Restless Legs Syndrome': 'MCN',
  'Nightmare Disorder': 'TAX', 'Factitious Disorder Imposed on Self': 'KPX', 'Reactive Attachment Disorder': 'NAP',
  'Prolonged Grief Disorder': 'DAK', 'Adjustment Disorder': 'DAK', 'Acute Stress Disorder': 'AXO', 'Kleptomania': 'OUP',
  'Avoidant/Restrictive Food Intake Disorder': 'ANO', 'Cyclothymic Disorder': 'DPZ', 'Gender Dysphoria': 'SPN',
};
const code = ch => Object.keys(CH).find(k => CH[k] === ch);
function wrongChapters(name, ch) {
  const list = (OWN_WRONG[name] || CONFUSED[code(ch)]).split('').map(k => CH[k]).filter(x => x !== ch);
  if (list.length < 3 || list.some(x => !CHAPTERS.includes(x))) throw new Error('Deck 1: bad wrong answers for ' + name);
  return list.slice(0, 3);
}
const short = ch => ch.replace(/ Disorders and Other Adverse Effects of Medication/, ' Disorders (medication effects)').replace(/ That May Be a Focus of Clinical Attention/, ' (a focus of clinical attention)');

// Deck 1, chapter by chapter in DSM order: first a recall card (what the chapter holds), then that chapter's
// multiple-choice placement cards. So reward chances turn up from the first few minutes, not after 21 recall cards.
function deck01() {
  const cards = [];
  for (const ch of CH_ORDER) {
    const tables = TABLES.filter(t => t.group === ch);
    const list = tables.map(t => t.members && t.members.length > 1 ? t.name + ' (' + namesOf(t).join('; ') + ')' : t.name);
    // recall, but small: any two of the chapter's disorders (the whole list was too much for one card). guidKey keeps
    // the first version's identity, so re-importing updates these cards and keeps their review history.
    cards.push({ kind: 'basic', front: 'Name <b>any two</b> disorders in the DSM-5-TR chapter<br><b>' + ch + '</b>',
      back: '<i>Good if you named two of these:</i><br>' + list.join('<br>'),
      guidKey: 'Which disorders are in the DSM-5-TR chapter<br><b>' + ch + '</b>?',
      tags: ['deck01', 'chapter::' + tag(ch), 'type::chapter_contents', 'source::game'].concat(tables.some(t => t.draft) ? ['draft'] : [], tables.some(t => t.adult) ? ['adult'] : []) });
    for (const [name, why] of PLACEMENT) {
      const c = chapterOf(name);
      if (!c) throw new Error('Deck 1: "' + name + '" is not in the game data');
      if (c !== ch) continue;
      cards.push({ kind: 'mc', question: 'Which DSM-5-TR chapter is <b>' + name + '</b> in?',
        choices: [ch].concat(wrongChapters(name, ch)).map(short), answer: short(ch), explanation: why,
        tags: ['deck01', 'chapter::' + tag(ch), 'type::placement', 'source::game'].concat(draftOf(name) ? ['draft'] : []) });
    }
  }
  const placed = cards.filter(c => c.kind === 'mc').length;
  if (placed !== PLACEMENT.length) throw new Error('Deck 1: ' + (PLACEMENT.length - placed) + ' placement cards lost');
  return writeDeck('deck01-the-map.json', 'DSM-5-TR Differentials::01 The map', cards);
}

const built = { 'deck01-the-map.json': deck01() };
for (const [f, n] of Object.entries(built)) console.log(f + ': ' + n + ' cards');
