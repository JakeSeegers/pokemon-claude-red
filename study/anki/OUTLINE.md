# DSM-5-TR differential diagnosis: a 20-deck Anki plan

Twenty decks that grow harder step by step. Each deck brings back ideas from earlier decks in a harder form (a spiral),
so a fact you learn as a number in deck 3 comes back as a deciding clue in deck 6 and as part of a case in deck 19.

**Sources**
- **Game**: the study tables, criteria and prepared cases of this game (`src/data/dxcases*.js`, `dxcriteria.js`,
  `dxplans.js`). Cards from tables marked *draft* carry the tag `draft`: check them against the DSM-5-TR.
- **synthmind**: [JakeSeegers/synthmind](https://github.com/JakeSeegers/synthmind) (MIT License, by Buğra Ayan):
  assessment scales with cut-offs, teaching vignettes, ICD-10 codes and first-line therapies.

**How to use the plan**
- Add one deck at a time. Start the next deck when the current one has few new cards left (about 1 to 2 weeks).
- Keep 10 to 20 new cards a day. Reviews of earlier decks continue, which is where the overlap pays off.
- Every card has tags (`deck01`, `chapter::...`, `type::...`, `source::...`), so you can filter in the Anki browser.

## Tier 1: foundations (the map, the big numbers)

| # | Deck | What you learn | Builds on | Cards (about) |
|---|---|---|---|---|
| 1 | **The map** | The 21 chapters, what each holds, and where commonly misplaced disorders live (PTSD is not anxiety; DMDD is depressive; gambling sits with substances) | none | 64 |
| 2 | **Core pictures I** | The core features of the 25 most common disorders (MDD, GAD, panic, PTSD, OCD, ADHD, schizophrenia, bipolar I/II, anorexia, insomnia, alcohol use...): a picture of a person to name, then one core feature to recall | 1 | 50 |
| 3 | **The big numbers** | Thresholds and durations of the same 25: 5 of 9 for 2 weeks, 3 of 6 for 6 months, 1 week for mania, 4 days for hypomania, 6 months for schizophrenia | 2 | 35 |
| 4 | **Screening scales I** | PHQ-9, GAD-7, PCL-5, AUDIT, DAST-10, ISI, WHO-5: what each measures, its range and cut-offs (synthmind) | 2, 3 | 30 |

## Tier 2: the first differentials

| # | Deck | What you learn | Builds on | Cards (about) |
|---|---|---|---|---|
| 5 | **Rule out first** | The three rule-outs that come before any diagnosis: a medical condition, a substance or medication, and a normal reaction. Seen across many chapters | 1, 2 | 35 |
| 6 | **Mood against mood** | MDD, persistent depressive, bipolar I/II, cyclothymic, DMDD, PMDD, adjustment, bereavement, prolonged grief: what decides between them | 3, 5 | 45 |
| 7 | **Anxiety against anxiety** | Panic, agoraphobia, social anxiety, specific phobia, GAD, separation anxiety, selective mutism, illness anxiety | 3, 5 | 45 |
| 8 | **Symptom lists I** (cloze) | Fill-in lists: the 9 MDD symptoms, the 7 manic symptoms, the 6 GAD symptoms, the 13 panic symptoms, the 4 PTSD clusters | 3 | 20 |

## Tier 3: spectrums and specifiers

| # | Deck | What you learn | Builds on | Cards (about) |
|---|---|---|---|---|
| 9 | **Trauma and dissociation** | PTSD vs acute stress vs adjustment vs prolonged grief; dissociative amnesia, DID, depersonalization/derealization | 3, 6 | 40 |
| 10 | **The obsessive-compulsive spectrum** | OCD vs OCPD vs GAD vs tics vs superstitions; BDD, hoarding, trichotillomania, excoriation; insight | 7 | 40 |
| 11 | **Psychosis on a timeline** | Brief psychotic, schizophreniform, schizophrenia, schizoaffective, delusional, substance- and medical-induced; catatonia | 3, 5 | 45 |
| 12 | **Specifiers and severity, plus clinician scales** | ADHD presentations, substance use and gambling severity by count, MDD episode, phobia, anorexia and delusional types, conduct onset, OCD insight; HAM-D, MADRS, Y-BOCS, PANSS, CAPS-5 (synthmind) | 3, 4, 8 | 40 |

## Tier 4: whole chapters, ages and bodies

| # | Deck | What you learn | Builds on | Cards (about) |
|---|---|---|---|---|
| 13 | **Childhood and development** | ADHD, autism, intellectual developmental disorder, global developmental delay, communication, learning, tics, DCD, elimination, ODD, conduct, DMDD: age rules and what decides | 1, 6, 12 | 50 |
| 14 | **Eating and sleep** | Anorexia, bulimia, binge eating, ARFID, pica, rumination; insomnia, hypersomnolence, narcolepsy, apnea, circadian, parasomnias, RLS | 5 | 50 |
| 15 | **Substances** | Use disorder criteria and severity; intoxication and withdrawal syndromes by class and their sign counts; substance-induced vs primary disorders | 5, 12 | 45 |
| 16 | **Personality disorders** | Clusters A/B/C, the criteria counts, and how a lasting pattern differs from an episode (BPD vs bipolar, avoidant vs social anxiety, OCPD vs OCD) | 6, 7, 10 | 50 |

## Tier 5: the hard edges and whole cases

| # | Deck | What you learn | Builds on | Cards (about) |
|---|---|---|---|---|
| 17 | **Thinking, memory and medication** | Delirium vs neurocognitive disorder vs depression; NCD subtypes; neuroleptic malignant syndrome, akathisia, tardive dyskinesia, dystonia | 5, 11 | 40 |
| 18 | **Bodies, deception and not-a-disorder** | Somatic symptom, illness anxiety, conversion, psychological factors, factitious, malingering, uncomplicated bereavement | 5, 7 | 35 |
| 19 | **Cases I** | Short vignettes: name the diagnosis and the one differential that matters most (the game's prepared cases and synthmind's teaching cases); first-line therapy for synthmind's cases | all | 45 |
| 20 | **Twists, comorbidity and the sheet** | Cases whose answer is a medical cause, a substance or a normal reaction; when to say "still possible" (comorbidity) or "can't decide yet" (recheck after treatment) | all | 35 |

**Total: about 765 cards** across the 20 decks. The remaining material (about 300 more rule-outs, symptom lists and
ICD-10 codes) can become later "full pool" decks.

## Card types

- **Basic**: a question on the front, the answer on the back.
- **Cloze** (deck 8 and parts of 12): a list with blanks.
- Back sides stay short: the answer first, then one line of why.
