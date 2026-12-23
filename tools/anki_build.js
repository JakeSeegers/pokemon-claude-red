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

// ---------------- Deck 2: Core pictures I ----------------
// The 25 most common disorders. For each: a multiple-choice card (a short picture of a person, in our own words with no
// name hints -> which disorder? the wrong answers are its classic look-alikes) and a recall card (name ONE core
// feature). The game's core description is the explanation on the back. `table` names the game table (for the chapter
// tag and the core text); `name` is the answer as shown.
const PICTURES = [
  // mood
  { table: 'Major Depressive Disorder', picture: 'For the last 3 weeks: low mood nearly every day, no pleasure in his hobbies, poor sleep, tired, guilty, and he can\'t concentrate.',
    wrong: ['Persistent Depressive Disorder', 'Adjustment Disorder', 'Bipolar II Disorder'], key: '5 or more of 9 symptoms, including low mood or loss of interest, for 2 weeks or more.' },
  { table: 'Persistent Depressive Disorder', picture: 'She has felt low most days for years, as long as she can remember: low energy and low self-esteem, never a good stretch longer than a few weeks.',
    wrong: ['Major Depressive Disorder', 'Cyclothymic Disorder', 'Adjustment Disorder'], key: 'Low mood more days than not for 2 years or more (1 year in youth): chronic, not a 2-week episode.' },
  { table: 'Bipolar I Disorder', picture: 'For 10 days he has slept 2 hours a night and felt great, talked nonstop, made grand plans and spent all his savings.',
    wrong: ['Bipolar II Disorder', 'Cyclothymic Disorder', 'Attention-Deficit/Hyperactivity Disorder'], key: 'A manic episode: 1 week or more (or any length with hospitalization), with marked impairment.' },
  { table: 'Bipolar II Disorder', picture: 'Several past depressions, plus a 5-day stretch of high energy and little sleep that friends noticed, without serious trouble at work.',
    wrong: ['Bipolar I Disorder', 'Major Depressive Disorder', 'Cyclothymic Disorder'], key: 'A hypomanic episode (4 days or more, no marked impairment) plus a major depressive episode, and never mania.' },
  // anxiety
  { table: 'Generalized Anxiety Disorder', picture: 'For over a year she has worried most days about money, health, family and work. She can\'t switch it off: tense, tired, poor sleep.',
    wrong: ['Panic Disorder', 'Illness Anxiety Disorder', 'Adjustment Disorder'], key: 'Hard-to-control worry about many things, 6 months or more, with 3 or more body or mind symptoms.' },
  { table: 'Panic Disorder', picture: 'Several sudden surges of pounding heart and fear of dying, out of the blue. For a month he has dreaded the next one.',
    wrong: ['Generalized Anxiety Disorder', 'Agoraphobia', 'Illness Anxiety Disorder'], key: 'Unexpected panic attacks, then 1 month or more of worry about them or a change in behavior.' },
  { table: 'Agoraphobia', picture: 'She avoids buses, crowds and shops and won\'t leave home alone, afraid she couldn\'t get out or get help if something happened.',
    wrong: ['Social Anxiety Disorder', 'Panic Disorder', 'Specific Phobia'], key: 'Fear in 2 or more of 5 situations because escape or help would be hard, 6 months or more.' },
  { table: 'Social Anxiety Disorder', picture: 'He dreads speaking in class, eating in front of others and meeting new people, sure he will be judged or embarrassed. It has gone on for 2 years.',
    wrong: ['Agoraphobia', 'Generalized Anxiety Disorder', 'Avoidant Personality Disorder'], key: 'Fear of scrutiny in social situations, 6 months or more.' },
  { table: 'Specific Phobia', picture: 'For years she has been terrified of dogs: she crosses the street when one appears, though the danger is small.',
    wrong: ['Agoraphobia', 'PTSD', 'Social Anxiety Disorder'], key: 'Marked fear of one object or situation, out of proportion, 6 months or more.' },
  { table: 'Separation Anxiety Disorder', picture: 'A 7-year-old cries every school morning, fears something bad will happen to his mother, and gets stomachaches on school days.',
    wrong: ['Social Anxiety Disorder', 'Generalized Anxiety Disorder', 'Adjustment Disorder'], key: 'Excessive fear of separation from attachment figures: 4 weeks or more in youth.' },
  // trauma, OCD
  { table: 'PTSD or Acute Stress Disorder', name: 'PTSD', picture: 'Since a serious car crash 4 months ago: nightmares and flashbacks, avoids driving, jumpy, feels cut off from others.',
    wrong: ['Acute Stress Disorder', 'Adjustment Disorder', 'Specific Phobia'], key: 'A trauma, then intrusion, avoidance, mood and arousal changes for MORE than 1 month (acute stress disorder: 3 days to 1 month).' },
  { table: 'Adjustment Disorder', picture: 'Since her divorce 6 weeks ago she is tearful, can\'t focus and has missed some work. Her sleep, appetite and interests are fine.',
    wrong: ['Major Depressive Disorder', 'PTSD', 'Persistent Depressive Disorder'], key: 'Distress or impairment within 3 months of a stressor, when no other disorder\'s criteria are met.' },
  { table: 'Obsessive-Compulsive Disorder', picture: 'Intrusive fears of germs; he washes his hands for 2 hours a day. He knows it is too much and hates doing it.',
    wrong: ['Generalized Anxiety Disorder', 'Obsessive-Compulsive Personality Disorder', 'Illness Anxiety Disorder'], key: 'Obsessions and/or compulsions taking over 1 hour a day or causing impairment; they feel unwanted.' },
  // neurodevelopmental, psychosis
  { table: 'Attention-Deficit/Hyperactivity Disorder', picture: 'Since age 6, at home and at school: loses things, leaves tasks unfinished, blurts out answers and can\'t wait his turn.',
    wrong: ['Oppositional Defiant Disorder', 'Autism Spectrum Disorder', 'Specific Learning Disorder'], key: 'Inattention and/or hyperactivity-impulsivity beyond age level, several symptoms before 12, in 2 or more settings.' },
  { table: 'Autism Spectrum Disorder', picture: 'Since early childhood: little back-and-forth conversation, rare eye contact, strict routines and an intense interest in train timetables.',
    wrong: ['Social Anxiety Disorder', 'Attention-Deficit/Hyperactivity Disorder', 'Social (Pragmatic) Communication Disorder'], key: 'Social communication deficits plus restricted, repetitive behavior or interests, from early development.' },
  { table: 'Schizophrenia or Schizophreniform Disorder', name: 'Schizophrenia', picture: 'For 8 months: he hears voices commenting on him, believes neighbors put thoughts in his head, his speech is hard to follow, and he stopped working.',
    wrong: ['Schizophreniform Disorder', 'Delusional Disorder', 'Bipolar I Disorder'], key: '2 or more psychotic symptoms (one of delusions, hallucinations, disorganized speech), 6 months or more in all (schizophreniform: 1 to 6 months).' },
  { table: 'Delusional Disorder', picture: 'For a year she has been sure her coworker is poisoning her. Otherwise she works, talks and acts normally, with no hallucinations.',
    wrong: ['Schizophrenia', 'Paranoid Personality Disorder', 'Brief Psychotic Disorder'], key: 'Delusions for 1 month or more; schizophrenia\'s criteria never met; function mostly intact.' },
  // eating, sleep, substance
  { table: 'Anorexia Nervosa', picture: 'Very low weight after strict dieting; terrified of gaining weight; she still sees herself as fat.',
    wrong: ['Bulimia Nervosa', 'Avoidant/Restrictive Food Intake Disorder', 'Major Depressive Disorder'], key: 'Restriction to low weight, fear of gaining, and a disturbed view of body shape or weight.' },
  { table: 'Bulimia Nervosa', picture: 'Normal weight. Weekly binges with loss of control, then vomiting to make up for them. Her self-worth hangs on her shape.',
    wrong: ['Binge-Eating Disorder', 'Anorexia Nervosa', 'Borderline Personality Disorder'], key: 'Binges plus compensation (vomiting, laxatives, fasting, exercise), weekly for 3 months.' },
  { table: 'Binge-Eating Disorder', picture: 'Weekly binges of huge amounts eaten fast, out of control, with disgust afterward. No vomiting, fasting or other making up for it.',
    wrong: ['Bulimia Nervosa', 'Anorexia Nervosa', 'Major Depressive Disorder'], key: 'Binges with distress, weekly for 3 months, WITHOUT regular compensation.' },
  { table: 'Insomnia Disorder', picture: 'For 4 months he lies awake for hours most nights, though he goes to bed on time. By day he is tired and irritable.',
    wrong: ['Circadian Rhythm Sleep-Wake Disorders', 'Breathing-Related Sleep Disorders', 'Generalized Anxiety Disorder'], key: 'Trouble falling or staying asleep or early waking, 3 nights a week for 3 months, despite the chance to sleep.' },
  { table: 'Substance Use Disorders', name: 'Alcohol Use Disorder', picture: 'This past year he drinks more than he plans, failed to cut down, needs more to feel it, and missed work after drinking.',
    wrong: ['Alcohol Intoxication', 'Alcohol Withdrawal', 'Antisocial Personality Disorder'], key: '2 or more of 11 problems in 12 months (severity: 2-3 mild, 4-5 moderate, 6+ severe).' },
  // personality, somatic
  { table: 'Borderline Personality Disorder', picture: 'Since her late teens: stormy relationships, frantic fear of being left, sudden anger, self-harm and a constant empty feeling.',
    wrong: ['Bipolar II Disorder', 'Histrionic Personality Disorder', 'PTSD'], key: 'A lasting pattern of unstable relationships, self-image and mood, with impulsivity: 5 or more of 9.' },
  { table: 'Somatic Symptom Disorder', picture: 'Months of back pain with normal tests. He spends hours a day worrying about it and searching online, and gave up his hobbies.',
    wrong: ['Illness Anxiety Disorder', 'Functional Neurological Symptom Disorder (Conversion Disorder)', 'Generalized Anxiety Disorder'], key: 'Real, distressing body symptoms PLUS excessive thoughts, feelings or behavior about them, 6 months or more.' },
  { table: 'Illness Anxiety Disorder', picture: 'He has few body symptoms, but for a year he has been sure he has cancer. He checks his body daily and normal tests don\'t reassure him.',
    wrong: ['Somatic Symptom Disorder', 'Obsessive-Compulsive Disorder', 'Generalized Anxiety Disorder'], key: 'Preoccupation with having a serious illness, with no or mild body symptoms, 6 months or more.' },
];
function deck02() {
  const cards = [];
  const groups = [PICTURES.slice(0, 4), PICTURES.slice(4, 10), PICTURES.slice(10, 13), PICTURES.slice(13, 17), PICTURES.slice(17, 22), PICTURES.slice(22)];
  for (const g of groups) {
    // a group of related disorders: their pictures first, then a recall card for each
    for (const p of g) {
      const t = TABLES.find(x => x.name === p.table);
      if (!t) throw new Error('Deck 2: no table ' + p.table);
      const name = p.name || p.table;
      cards.push({ kind: 'mc', question: p.picture + '<br><br><b>Which disorder fits best?</b>', choices: [name].concat(p.wrong), answer: name,
        explanation: p.key + '<br><br><i>Core:</i> ' + t.core,
        tags: ['deck02', 'chapter::' + tag(t.group), 'type::picture', 'source::game'].concat(t.draft ? ['draft'] : []) });
    }
    for (const p of g) {
      const t = TABLES.find(x => x.name === p.table), name = p.name || p.table;
      cards.push({ kind: 'basic', front: 'Name <b>one</b> core feature of<br><b>' + name + '</b>', back: '<i>Good if you named one of these:</i><br>' + t.core + '<br><br>' + p.key,
        tags: ['deck02', 'chapter::' + tag(t.group), 'type::core_feature', 'source::game'].concat(t.draft ? ['draft'] : []) });
    }
  }
  return writeDeck('deck02-core-pictures.json', 'DSM-5-TR Differentials::02 Core pictures', cards);
}

const built = { 'deck01-the-map.json': deck01(), 'deck02-core-pictures.json': deck02() };
for (const [f, n] of Object.entries(built)) console.log(f + ': ' + n + ' cards');
