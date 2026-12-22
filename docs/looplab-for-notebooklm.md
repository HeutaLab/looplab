# LoopLab — a complete description of the site, for learning and for learners

*A source document describing what LoopLab is, what it teaches, how it teaches it, and
how a learner or a teacher moves through it. Everything here describes the site as it
actually is, and was last checked against the live app on 15 December 2026, the day
class sign-in, Own Tracks and the teacher pages went live.*

---

## 1. What LoopLab is, in one paragraph

LoopLab is a browser-based music-coding game that teaches children to write **real Sonic
Pi code** — the same commands, synth names and sample names used in the free Sonic Pi
desktop application — by using that code to make dance music they can hear immediately.
It has two halves. **The Studio** is a six-level course that introduces one coding idea
at a time. **The Club** is a performance area where the learner takes eight original dance
tracks, debugs them by ear, and then performs them live to an animated crowd, editing the
code while it is playing. Nothing the learner writes is thrown away: any track can be
copied out as plain Sonic Pi source and pasted into the real application. The strapline
on the front screen is *"Learn to code music — then DJ the club."* After the Club comes a
third part, **Own Tracks**, where the learner writes a track of their own in the real Sonic
Pi, gets feedback on it from Gemini, decides what to change, and remixes it (§18).

The site is a single-page web app at `looplab.heutalab.com`. Played on its own, it runs
entirely in the browser, has no accounts, makes no network calls after the page loads, and
works offline. A class can instead sign in with a code word from their teacher. Their work
is then saved to LoopLab's own class server, so it follows them to any device and the
teacher can see it (§18).

---

## 2. Who it is for, and where it is used

- **Age range:** 9–13 (upper primary and lower secondary).
- **Two settings, deliberately both supported at once:**
  - **In school** — shared devices, a class of up to about 30, lessons of about 45
    minutes, often two children to one machine.
  - **At home** — a phone, no supervision, and no Sonic Pi installed.
- **Prior knowledge assumed:** none. No coding experience, no music theory, no ability to
  read staff notation. The learner needs to be able to read short sentences and tap or type.
- **Prior software assumed:** none. Sonic Pi itself is *not* required to use LoopLab; it
  is the destination the site points learners towards, not a dependency.

The design consequence of serving both settings is that everything is local and portable:
a child can start at school and carry their progress home by writing an eight-character
code in their exercise book. A child signed in with a class does not need the code: their
work follows them (§18).

---

## 3. The language LoopLab teaches

Every line of code shown, tapped or typed in LoopLab is valid Sonic Pi. There is no
invented pseudo-language and no block-only dialect that has to be unlearned later.

### Commands taught

| Command | What it does | Introduced in |
|---|---|---|
| `play 60` | Plays one note. The number is a MIDI note number: 60 is middle C, higher numbers sound higher. | Level 1 |
| `sleep 0.5` | Waits before the next line. The number is in beats. | Level 1 |
| `3.times do` … `end` | Repeats everything between `do` and `end` three times. | Level 2 |
| `sample :bd_haus` | Plays a drum sound by its real Sonic Pi name. | Level 3 |
| `use_synth :saw` | Changes the instrument used by every `play` after it. | Level 4 |
| `live_loop :drums do` … `end` | A loop that runs forever, on its own, alongside other live loops. | Level 5 |
| `use_bpm 130` | Sets the tempo in beats per minute. | Level 6 |
| `play choose([57, 60, 62, 64, 67])` | Picks one note at random from a list, every time round. | Level 6 |
| `sample choose([:sn_dolf, :drum_cymbal_closed])` | The same idea for drums. | Level 6 |
| `sleep rrand(0.25, 0.5)` | Waits a random amount of time between two values. | Level 6 |

### The three drum samples

- `:bd_haus` — the house kick drum (the "boom"), shown on the Studio's note highway with 🦶
- `:sn_dolf` — the snare (the "crack"), shown with 🥁
- `:drum_cymbal_closed` — the closed hi-hat (the "tss"), shown with ✨

These are the genuine Sonic Pi sample names, kept deliberately rather than simplified, so
that the code transfers. The site teaches the everyday word and the real name together.

### The seven instruments (`use_synth`)

`:beep` (the default, a soft triangle tone) · `:saw` (buzzy) · `:square` (game-console
sounding) · `:tb303` (squelchy acid bass) · `:prophet` (wide and warm, good for chords) ·
`:pretty_bell` (dreamy bell) · `:piano` (an electric-piano sound for house chords and bass).

### The note numbers in use

The palettes offer notes between 31 and 79 — bass notes in the 30s and 40s, melody notes
in the 60s and 70s. Learners are never asked to name a note; they learn that *bigger number =
higher sound* and that certain numbers sound good together.

In the Studio that second idea is built in. The notes offered in Levels 1, 2 and 4 are 48, 52,
55, 57, 60, 62, 64, 67, 69 and 72, which all belong to one five-note scale (A minor
pentatonic), so whatever a learner writes there, the notes fit each other.

### Timing

Sleeps are always fractions of a beat: `0.25`, `0.5`, `0.75`, `1`, `1.5`, `2`. One bar is
four beats. Level 5 makes this explicit by requiring a loop whose sleeps add up to *exactly*
four beats, with a live beat counter on screen.

---

## 4. How the site is organised

The learner sees a small number of screens:

1. **"Who's playing?"** — a list of players on this device. On a fresh device this is the
   first thing shown. The learner either taps **Join my class** (§18) or **Play without a
   class** and types a first name or nickname.
2. **The Map** — the home screen. It shows the LoopLab title, a greeting from DJ Loop, the
   six Studio levels as a crew of six characters with star ratings and locks, and the
   entrance to The Club. It also carries the save indicator and buttons for "My progress" and
   "Switch player".
3. **A Level screen** — three phase tabs across the top and the current phase below.
4. **The Club** — a "crate" of eight records to pick from.
5. **The record screen** — repairing the record, then the live set, then a results card.
6. **My progress** — the report, the progress code, and the code-entry box.
7. **The Teacher panel** — hidden; see §11.
8. **Own Tracks** — the last stage, after the Club; see §18.
9. **The teacher pages** at `looplab.heutalab.com/teacher` — for the teacher, not the
   learner; see §18.

### The crew

Each Studio level has its own mentor, who appears on the map, greets the learner at the top of
the level and does the teaching there.

| Level | Mentor | Who they are | The code they teach | What they say on the map |
|---|---|---|---|---|
| 1 | Reverb | a robot with a screen for a face | `play` + `sleep` | *"Every note is a number. I'll count the gaps."* |
| 2 | Octave | an owl in spiral goggles | `3.times do` | *"Write the pattern once. The loop does the repeating."* |
| 3 | Sample Sam | a hedgehog with patch-cable quills | `sample` | *"Kick, hat, snare, hat — all real sample names."* |
| 4 | Synth-ia | a hooded wizard with a glowing keytar | `use_synth` | *"Pick your sound: buzzy saw, game-y square, dreamy bell."* |
| 5 | Cadence | a capybara in a hoodie and headphones | `live_loop` | *"Take your time: drums and bass, side by side."* |
| 6 | Echo & BPM | a cat beside a metronome | `use_bpm` + `choose` | *"Set the tempo first — then let the notes surprise you."* |

A seventh voice, **DJ Loop**, hosts everything outside the levels: the map, The Club and the
live set. **Amp**, an amplifier with a face, is on the door of The Club.

### The note highway

In the Studio and the live set there is a **note highway**: a five-lane view where each note or
drum hit falls down the screen and bursts on a hit line exactly as it sounds. Low sounds occupy
the left lanes, high sounds the right; drums are squares, notes are circles labelled with their
number. On the Club's repair screen the highway has one lane per loop instead, and each falling
tile is labelled with the line of code that made it. Either way it exists so that code, sound
and time are visibly the same thing.

---

## 5. The teaching model

### 5.1 I do → We do → You do

Every level in the Studio has three phases, shown as tabs and worth one star each:

- **I do — "Watch."** The mentor's own code is on screen. The learner presses play, hears it,
  and watches the highway. A closing message explains what just happened. The button to move on
  (*"Got it! Next"*) only becomes available once the demo has actually played through.
- **We do — "Together."** The same kind of code, but with two blanks in it (three in Level 6).
  Four chips are offered, and not all of them belong. The learner taps chips into the blanks
  and presses **Play & check**. There is also **Hear the goal**, which plays the correct
  version. A wrong answer is answered with a hint that points at listening, never at failure.
- **You do — "Your turn."** An open build with a palette of chips and a checklist of goals (for
  example, *use `play` at least four times*). Goals tick green as they are met. The level
  completes when every goal is met **and** the learner has played their own track.

In Levels 5 and 6 the third phase is a staged build instead, with the tab reading
"Build it" (see §5.3).

Completing all three phases awards three stars, triggers a confetti celebration, and
unlocks the next level.

### 5.2 The scaffolding ramp: chips → hybrid → typed

The single most important pedagogical structure in LoopLab is the gradual removal of
scaffolding across the whole site, in three named modes:

| Mode | What the learner does | Where it appears |
|---|---|---|
| **chips** | Taps buttons; each tap writes the code. No typing at all. | Studio Levels 1–4; club records *Basement 707* and *Acid Alley* |
| **hybrid** | Types into a real code editor — and the chips are still there, but a chip now *types its text at the cursor* instead of adding a line. The learner watches the syntax appear, then starts typing it themselves. | Studio Level 5; club records *Golden Hour* and *Two-Step Rain* |
| **typed** | Types the code. The chips are hidden behind a button labelled *"Stuck? Show me the blocks"*, one tap away. | Studio Level 6; club records *Deep Water*, *Cold Signal*, *Breakbeat Junction* and *Hardfloor Finale* |

Two design rules go with this: the scaffolding falls away but the code never changes, so nothing
has to be relearned; and returning to the blocks is always one tap and is never described as a
step backwards. (The button to hide them again reads *"Hide the blocks — I've got this"*.)

In the Club the learner repairs one value at a time rather than writing whole lines, so hybrid
and typed records work the same way there: typing is offered first, and the chips are one tap
away behind *"Stuck? Show the chips"*.

### 5.3 The staged build ("Build Lab")

In Levels 5 and 6, instead of a free build, the learner works through numbered **stages**,
each with a short brief, its own hint, and its own automatic check. Only the chips and loops
that a stage needs are unlocked, so the palette grows as the learner progresses rather than
overwhelming them at stage one. When a stage's check passes, a green banner appears and the
next stage opens about a second later. Some stages require *playing* the result a certain
number of times, not just writing it, so that listening is part of the work.

---

## 6. The Studio, level by level

### Level 1 — First Notes, with Reverb
- **Idea:** `play` turns a number into a note; `sleep` puts a gap between notes.
- **Watch:** a riser, five notes climbing — `play 57`, `play 60`, `play 64`, `play 67`,
  `play 72`, with `sleep 0.5` between them.
- **Together:** an original dance hook with two pieces missing — one `play` value and one
  `sleep` value.
- **Your turn goals:** use `play` at least 4 times; use `sleep` at least 3 times; use 2
  different note numbers.
- **Palette:** notes 48, 52, 55, 57, 60, 62, 64, 67, 69, 72; sleeps 0.25, 0.5, 1.

### Level 2 — Loop Magic, with Octave
- **Idea:** a loop repeats code so you write less and get more music. Inside `3.times do`, six
  short lines (three notes, three sleeps) make nine notes. The sleeps are not all the same
  length, so the pattern gallops when it repeats.
- **Together:** fill in the repeat count and a missing note in a bouncy loop.
- **Your turn goals:** turn on Repeat (which is a loop); at least 2 `play`s; at least 2
  `sleep`s.
- **Completing this level unlocks The Club.**

### Level 3 — Drum Machine, with Sample Sam
- **Idea:** `sample` plays drums, using their real names. The demo is a kick on every beat with
  a hat in every gap — **four-on-the-floor**, the beat under most of the records in the Club.
- **Together:** one kick is swapped for a snare, so the same four slots become a different
  feel. The hat and the snare have gone missing; the learner places them by ear.
- **Your turn goals:** 2 different drum sounds; Repeat on; 8 or more drum hits in total.

### Level 4 — Super Jam, with Synth-ia
- **Idea:** `use_synth` changes the instrument, and — crucially — **notes with no `sleep`
  between them play at the same time**. In the demo a kick and a bass note hit as one, and then
  three notes together make a chord.
- **Together:** choose the wide, warm `:prophet` sound and find the note that finishes the
  chord.
- **Your turn goals:** choose a sound with `use_synth`; use at least 1 drum sample; at least 3
  `play`s; Repeat on.
- Finishing this level is framed as graduating: *"You're a LoopLab DJ now. The Club is waiting —
  go and bring the house down."*

### Level 5 — Two Loops at Once, with Cadence
- **Idea:** real tracks have parts playing simultaneously. A `live_loop` runs forever on its
  own, and you can have several, locked to the same clock. Runs at 126 BPM.
- **Watch:** a drums loop one beat long and a `:piano` bass loop four beats long, running
  together and staying in time. Every bass note falls in a gap between two kicks. This is the
  groove under *Basement 707*, the first record in the Club.
- **Together:** the mentor's drum loop is already rolling; the learner fills in the bass loop so
  that it locks in.
- **Staged build (hybrid mode, beat counter visible), four stages:**
  1. *Lay the foundation* — in `:drums`, at least 4 drum hits and sleeps totalling exactly
     4 beats.
  2. *Add the low end* — switch to `:bass`, at least 3 notes, sleeps totalling exactly 4
     beats, so it matches the drums.
  3. *Run them together* — press play and hear both loops at once.
  4. *Make it yours* — free build, 12+ lines across the two loops, then play it again.

### Level 6 — Never the Same Twice, with Echo & BPM
- **Idea:** `use_bpm` sets the speed; `choose` picks a random item from a list every time
  round, so the same code produces different music. This is **generative music**. The notes in
  the demo's list all belong to one scale, which is why any pick sounds right: *"Pick a good
  list and randomness cannot go wrong."* Runs at 130 BPM.
- **Together:** set the tempo and give `choose` a list of notes and a list of drums. It plays
  three times round, so the learner hears the same code come out differently in one go.
- **Staged build (typed mode), five stages:**
  1. *Set the tempo* — add a `use_bpm` line (house lives around 126–134).
  2. *Add a random note* — a `play choose([...])` line.
  3. *Randomise the drums* — a `sample choose([...])` line, plus at least 3 sleeps, because
     *"Without sleeps, everything lands at once."*
  4. *Hear it change* — play the loop twice and listen to the difference.
  5. *Your generative track* — 10+ lines, play it, and copy it into real Sonic Pi.

### Progression rules in the Studio
- Level 1 is open. Every later level unlocks when the previous one has all three stars.
- Within a level, phase *n* is available once the learner has *n* stars, so phases are
  taken in order but can be revisited freely.
- Stars never go down.

---

## 7. The Club

The Club opens when the learner finishes Level 2 with all three stars. It holds a crate of
eight original records written in classic dance styles, between 122 and 140 BPM. Each record is
four live loops of real Sonic Pi code running at once. Most loops are one bar (four beats) long;
the chords in *Golden Hour* and *Deep Water*, and the bass in *Golden Hour*, take two bars to
come round.

| # | Record | Style | BPM | Key | Loops | Bugs | Mode | Opens |
|---|---|---|---|---|---|---|---|---|
| 1 | Basement 707 | Chicago House | 126 | A minor | drums, claps, bass, stabs | 3 | chips | with the Club |
| 2 | Acid Alley | Acid House | 132 | E minor | drums, claps, acid, lead | 3 | chips | with the Club |
| 3 | Golden Hour | Piano House | 124 | F major | drums, claps, keys, bass | 3 | hybrid | 5 Studio levels finished |
| 4 | Two-Step Rain | UK Garage | 134 | G minor | drums, shaker, bass, chords | 4 | hybrid | 5 Studio levels finished |
| 5 | Deep Water | Deep House | 122 | D minor | drums, claps, sub, chords | 3 | typed | 6 Studio levels finished |
| 6 | Cold Signal | Detroit Techno | 130 | C minor | drums, claps, bass, arp | 3 | typed | 6 Studio levels finished |
| 7 | Breakbeat Junction | Big Beat / Breaks | 136 | A minor | drums, hats, bass, riff | 4 | typed | 6 Studio levels finished |
| 8 | Hardfloor Finale | Peak-Time Techno | 140 | G minor | drums, claps, bass, siren | 4 | typed | 6 Studio levels finished |

A Studio level counts as finished when it has all three stars. The records open in step with the
Studio on purpose: Level 5 teaches typing with blocks to hand and Level 6 teaches typing alone, so
a learner is never given a record written in a way nobody has shown them. Earning any medal on a
record also opens the one after it. The keys are given here for music teachers; the game itself
does not show them.

Each record is played in two stages — repair it, then perform it — followed by a results card.

### 7.1 The eight records, and what is wrong with each

Every record *"came back from the studio with bugs"*. The clues below are the game's own words,
shown when a learner tries a repair that is not right yet. They never give the answer.

1. **Basement 707** — Chicago house. A kick on every beat, with the piano bass and the piano
   chord stabs sitting in the gaps between the kicks. Level 5 teaches its opening.
   - *"One bass note leans a semitone too high."* (pitch)
   - *"Something heavy got into the hats."* (wrong drum)
   - *"The stabs are rushing — one gap is too short."* (timing)
2. **Acid Alley** — acid house. A squelchy `:tb303` riff of sixteen quick notes under a buzzy
   `:saw` lead.
   - *"One note in the riff isn't in the key."* (pitch)
   - *"The riff has developed a limp."* (timing)
   - *"The siren has turned into a music box."* (wrong instrument)
3. **Golden Hour** — piano house. Four piano chords spread over two bars, with the bass moving
   underneath them.
   - *"One note in the first chord is off-key."* (pitch)
   - *"The bass takes a wrong turn on the third chord."* (pitch)
   - *"The claps are coming in too early."* (timing)
4. **Two-Step Rain** — UK garage. Not four-on-the-floor: there are only two kicks in the bar and
   the second one lands off the beat, with the snare on beats 2 and 4.
   - *"A kick has gone missing and the bounce went with it."* (wrong drum)
   - *"One bass note is a semitone out."* (pitch)
   - *"The stab chord has a sour note in the middle."* (pitch)
   - *"The shaker is sliding away from the beat."* (timing)
5. **Deep Water** — deep house, and the slowest record. Two long chords across eight beats with
   plenty of space around them.
   - *"The first chord is holding a note that doesn't belong."* (pitch)
   - *"The sub bass wobbles onto a wrong note."* (pitch)
   - *"The chord isn't breathing any more — it's cut short."* (timing)
6. **Cold Signal** — Detroit techno. An **arpeggio** (a chord played one note at a time) climbs
   and falls over an offbeat bass.
   - *"One note in the arpeggio has gone bright."* (pitch)
   - *"The arpeggio is on the wrong instrument."* (wrong instrument)
   - *"The bass has drifted onto the kick."* (timing)
7. **Breakbeat Junction** — big beat. The other record that is not four-on-the-floor: the kicks
   stumble around the beat, and the drums lead the track.
   - *"A kick in the middle of the break has gone missing."* (wrong drum)
   - *"The riff hits one wrong note."* (pitch)
   - *"One bass note is sour."* (pitch)
   - *"The break has lost its stumble — one gap is too long."* (timing)
8. **Hardfloor Finale** — peak-time techno, and the fastest record. Offbeat bass, busy hats and a
   `:square` siren.
   - *"The offbeat bass isn't on the offbeat any more…"* (timing)
   - *"The siren hits a sour note."* (pitch)
   - *"One bass note is wrong."* (pitch)
   - *"Something heavy snuck into the hats."* (wrong drum)

#### How the repair screen works

The screen shows the four loops as four lanes of falling notes, with the code of one loop beside
them. The lane the learner is working in is labelled **YOUR LANE**. The same three tabs run along
the top as in the Studio:

- **I do (Watch)** — listen. **Hear the goal** plays the record as it should sound; **Play this
  loop** plays it as it is now, bugs and all. Both keep looping until stopped.
- **We do (Together)** — the first bug. Its value is shown as a blank, `?`, for the learner to
  fill in.
- **You do (Your turn)** — the remaining bugs, one at a time. Now the wrong value is left in the
  code, in red, and the learner replaces it.

On the first two records the learner taps a chip (*"Write with these"*). From *Golden Hour* onward
they type the value into a row of boxes, one box per character (or one wide box for a long sample
name), with the chips a tap away.

A right answer turns the line green and marks it *"locked in"*; the **combo** goes up and the
**crowd** meter rises. A wrong answer is written into the code and simply plays sour: a clue
appears, the combo resets and the crowd quietens a little. The crowd never empties and the learner
can try as often as they like. Each repair earns a star, up to three. When every bug is fixed a
**Take the booth** button appears, which leads to the live set.

Repairs are saved automatically, so an interrupted lesson does not mean listening for the same
sour note twice. *"Silence the room"* mutes the sound while the notes keep falling.

This stage is the site's debugging curriculum: read, listen, compare against a known-good version,
change one thing, listen again.

### 7.2 The Live Set — performing the code
A set is **48 bars** long. It starts with only the drums running; the other loops are muted.
On screen: a bar counter, a **crowd hype** meter from 0–100%, a dancing crowd, a running
commentary, and the note highway. The learner has four controls:

- **Mute / unmute each loop** — changes take effect at the start of the next bar.
- **BPM up and down** in steps of 2, between 118 and 148.
- **Live code edits** — tap a line, choose a new value; the edit drops in on the next loop,
  exactly as it would in a real `live_loop`.
- **End set** at any time.

Two things happen during a set:
- **Crowd requests** appear every eight bars, starting at bar 4: *"Drop the bass! Bring it
  IN!"*, *"Strip it back — cut the stabs!"*, *"Take it to 130 BPM!"* Meeting a request
  within eight bars gives +15 hype; letting it expire costs 10.
- **Glitches** strike at bars 10, 24 and 38: one line of a running loop is silently
  corrupted — a note shifted by one, a sleep made the wrong length, a drum swapped. Hype drains
  while it persists; fixing it live gains +12 and the message *"Live fix — the floor goes
  wild!"* After a few bars the offending line is highlighted, so nobody is stuck.

Hype also rises for keeping the track full — running three or more loops gains the most hype
each bar, two gains a little, one holds steady, and muting everything loses hype fast. The lesson
embedded in the scoring is *arrangement*: build it up, keep parts moving, respond, repair.

### 7.3 Results
The set is scored on **average crowd hype across the bars played**: 70%+ earns a gold
record, 50%+ a silver, 30%+ a bronze; below that the card reads *"The crowd wants more
practice"* with a tip. A set shorter than 16 bars does not earn a record. Records are
kept as the best ever achieved for that track — replaying can only improve them. From the
results card the learner can replay, go back to the crate, or **Take this track to Sonic
Pi**.

### 7.4 Exporting to Sonic Pi
From a Your-turn track, a staged build or a finished live set, the copy button makes LoopLab
generate genuine Sonic Pi source, complete with `use_bpm`, `live_loop :name do`
wrappers and indentation, ready to copy into the free desktop application. The map screen
states this plainly: *"Everything here is real Sonic Pi — real synth names, real
sample names, real live loops."*

---

## 8. How LoopLab talks to a learner who is wrong

This is a distinctive part of the design and worth understanding on its own.

**There are no fail states, no timers on learning content, no red crosses on a learner's
work, and no scores in the Studio.** The strongest negative feedback permitted anywhere in
the learning content is of the form *"not quite — have another listen."*

**Wrong answers in the "Together" phase** are answered with a listening hint, shown
immediately rather than after playback: *"Hmm, not quite the goal track — tap Hear the
goal, then try different chips!"* The learner still hears their own attempt, capped to about
ten seconds so that a wrong `sleep` value cannot produce a minute of near-silence before
they are told anything.

**Typed code gets error messages written for a ten-year-old.** There is no "unexpected
token", no "NaN", and every message contains a worked example of the corrected line. The
parser reports every bad line at once rather than stopping at the first. Examples of real
messages:

- `plai 60` → *"So close — `plai` should be `play` 🙂"*
- `sample snare` → *"Drums need a colon in front: `sample :sn_dolf`"*
- `sample :snare` → *"I don't know `:snare` — did you mean `:sn_dolf`?"*
- `sleep 0,5` → *"Use a dot for decimals: `sleep 0.5`"*
- `4 times do` → *"Nearly — put a dot in it: `4.times do`"*
- `play` on its own → *"`play` needs a note number after it, like `play 60`"*
- a missing `end` → *"One loop is still open — add `end` on its own line to close it."*
- an extra `end` → *"There's an extra `end` here — every `end` needs a `.times do` above it."*
- `live_loop :bass do` typed inside a staged build → *"You're already inside a loop here —
  just write the notes, and the game wraps them in the `live_loop` for you."*

Two mechanisms make this possible. A **word map** translates the vocabulary a child actually
has into the vocabulary Sonic Pi has — *snare, kick, hat, clap, boom, hihat, cymbal* map to
the real sample names; *bass, acid, lead, buzz, game, chip, bell, pad, chord, keys, stab*
map to the synths. And an **edit-distance check** catches ordinary typos. A recognised word wins over a
spelling guess, so the message teaches the real name rather than merely rejecting the input.

**Hints are never penalised.** Every stage of a staged build has one behind a **Hint** button;
every bug in the Club has a clue that appears by itself after a try that is not right.

---

## 9. Players, saving and carrying progress

### Local players
A single device holds up to 40 players. Each has a first name or nickname (16 characters
max), their own stars, their own records, and their own half-finished work. Switching player
swaps the entire state, so two children sharing a machine never see each other's progress.
The map shows who is playing and has a **Switch player** button.

### Autosave
Stars, records and **work in progress** are saved continuously — a partially built
loop, a partly repaired club record, the stage the learner had reached, and how many times
they had played it. Returning to a staged build produces the message *"Picking up where
you left off — your code is just as you had it."* The map shows the true saving status, including an
honest warning if the browser is refusing to store anything.

### Progress codes (school ↔ home)
The "My progress" screen shows an eight-character code in the form **`LL-XXXX-XXXX`**. It
encodes the learner's six level star ratings and eight club records into 35 bits, rendered in
Crockford base-32 with a checksum. Two consequences matter for learners: the alphabet has no
I, L, O or U, and confusable characters are corrected on entry, so a code copied by hand off
a whiteboard still works; and a mistyped character fails the checksum rather than silently
restoring the wrong progress.

Codes **merge upward only** — entering a code can add stars and better records, never remove
them. A child who did more at home than at school is not penalised for typing their school
code in. The instruction on screen is simply: *"Write this in your book. Type it in at
home to carry on there."*

Codes written down before December 2026, when the Club had six records, still work. They bring
back every star, and the medals for *Acid Alley*, *Hardfloor Finale* and *Deep Water* (which took
the place of *Deep Down*).

For a child playing without a class there is no cloud sync, no login and no server involved
in this — the code *is* the transport. A child signed in with a class does not need it (§18).

---

## 10. The progress report and evidence

"My progress" generates a plain-Markdown report containing:

- the learner's name and the date,
- how many Studio levels and Club tracks they have finished,
- whether they completed any level **by typing real Sonic Pi** rather than tapping blocks,
- a table of the six levels with stars and *how they wrote it* ("blocks", "blocks + typing",
  "typed it myself"),
- a table of the eight club tracks with records earned and the same mode column,
- an **"I can…"** checklist.

The "I can" statements are derived from what was actually completed, not self-reported, so
every tick is defensible:

- I can use `play` to turn numbers into notes
- I can use a loop to repeat music instead of writing it out
- I can use `sample` to play drum sounds
- I can change the instrument with `use_synth`
- I can run two `live_loop`s at the same time
- I can use `choose` and `rrand` so it never plays the same twice
- I can find a bug in code by listening to it
- I can keep a live set going and answer the crowd

The report can be **copied** (for pasting into Google Classroom during the lesson) or
**saved as a file** for an evidence folder. Both produce identical text, so a teacher
collecting thirty of them gets thirty identically shaped documents. The report footer states
that everything was done on the device and that the student themselves copied or saved it.

---

## 11. The teacher's controls

The teacher panel is deliberately invisible in the student interface. It opens by
**pressing and holding the LoopLab title on the map for three seconds**, and then asks for a
**four-digit PIN** (default `2468`, changeable, stored on the device rather than with a
player). A wrong PIN reveals nothing at all.

Inside it: manage players, unlock every level (for a learner joining mid-scheme or a
demonstration), reset the current player's progress (with a confirm-twice step), and change
the PIN.

Other classroom-facing features:
- A **master volume slider and mute** that persist across screens and belong to the device
  rather than the player — set once for the room.
- **Mute keeps the note highway animating**, so a track can be demonstrated silently on a
  projector.
- A **headphones prompt** on a device's first run: *"This one makes noise. Plug your
  headphones in so you can hear your track — and so everyone else can hear theirs."*
- A note for the commonest classroom problem, shown at the start of a level until its first star
  is earned: *"No sound? Turn the volume up, switch off silent mode, and tap play again."*

---

## 12. Privacy, safeguarding and offline use

These are stated product positions, not incidental technical facts. There are two ways to
play, and they differ in what leaves the device.

**Without a class:**
- **No accounts, no login, no email address.** A first name typed on the device is the only
  personal data, and it never leaves that device.
- **No network calls after the page loads.** No cloud sync, no API.

**With a class** (§18):
- **No pupil accounts or passwords.** A child picks their class, types the code word the
  teacher wrote on the board, and taps their first name.
- **What is kept on LoopLab's class server:** class names and code words, first names (with
  a last-name initial where two in a class match) and optional nicknames, and each child's
  LoopLab work — stars, medals, certificates, time spent, tries, wrong tries, their own
  tracks, the Gemini feedback they paste back and their decision about it — with the
  teacher's marks and private notes.
- **What is never kept:** surnames, emails, ages, photos, pupil passwords, anything typed in
  the Sonic Pi frame until the child pastes it into LoopLab, and anything typed into Gemini.
- The teacher can clear one child's work, or delete a class and everything in it.

**Either way:**
- **No telemetry and no analytics.** The deployment even suppresses the hosting platform's
  automatic analytics injection so that no beacon reaches a child's browser.
- **No chat, no user-to-user sharing, no leaderboards, no public profiles.** Children cannot
  contact each other through LoopLab, because there is nothing to contact through.
- **Works offline** once loaded, except Own Tracks, which needs the internet for Sonic Pi
  and Gemini. A class's saves wait on the device until the connection is back.
- **All audio is synthesised in the browser** — there are no audio files to download, and
  the drums are generated, not sampled recordings.
- **All musical content is original**, composed for the game in recognisable genres. There
  are no copyrighted melodies, samples or riffs.
- Without a class, progress leaves the device only when a human copies it: a progress code
  written in a book, or a report pasted or saved by the student.
- **Two outside sites, both only in Own Tracks:** the real Sonic Pi from `sonic-pi.net`
  (Sam Aaron's, open source), shown in a frame as soon as the child starts or opens a track, and a
  link to `gemini.google.com`. A school filter has to allow both.

---

## 13. Device and accessibility design

- **Mobile-first and portrait.** A phone gets a single column with everything reachable by
  one thumb; touch targets are large. On tablets, laptops and projectors the same layout
  gets more room, and from large screens up the phase screens split into two columns — what
  you watch (mentor, note highway, goals) beside what you edit — so nobody scrolls between
  making a change and hearing it.
- **On a phone, the Club's repair screen shows one lane at a time** — the one being repaired —
  with the code below it.
- **The lettering is Atkinson Hyperlegible**, a typeface designed to keep similar characters
  apart, because a learner has to tell `play 45` from `play 46` across a room.
- **Reduced motion** is respected: with the system setting on, all animation and transition
  is switched off.
- Interactive controls carry accessible labels; error messages and restore messages are
  announced politely to screen readers.
- Text inputs disable autocapitalise, autocorrect and spellcheck where code is being typed.
- A silent-audio unlock keeps sound working on iPhones even with the physical mute switch
  on — a common cause of "it doesn't work" in a classroom.
- Corrupt or unreadable saved data is discarded rather than allowed to lock a learner out.

---

## 14. What the site covers, in curriculum terms

**Computing / computer science**
- **Sequence** — code runs top to bottom; `sleep` is what puts events in time.
- **Iteration** — count-controlled loops (`n.times do`), and the reason for them: less
  typing, more music.
- **Concurrency** — several `live_loop`s running side by side and staying in time; the
  distinction between "at the same time" (no `sleep` between lines) and "one after another".
- **Debugging** — a whole game area built on it: reproduce, isolate (one lane at a time), compare
  against a correct version, change one thing, re-test. Including *live* debugging under
  time pressure in the set.
- **Syntax and error handling** — real syntax, real errors, but errors phrased as guidance.
- **Randomness and generative systems** — `choose` and `rrand`, and the idea that the same
  program can produce different output every run.
- **Parameters and abstraction** — `use_synth`, `use_bpm` and note numbers as values that
  change what a command does.
- **Data representation** — pitch as a number, duration as a number.

**Music**
- Beat, bar, tempo (BPM) and why dance music lives at around 120–140.
- Structure and arrangement: building a track up, stripping it back, responding to a room.
- Layering: drums, bass, chords/stabs, lead.
- Timbre: recognising and choosing between seven instrument sounds.
- Harmony: chords as notes played together, arpeggios as a chord played one note at a time, and
  why notes from one scale fit each other.
- Rhythm: four-on-the-floor compared with two-step and breakbeat.
- Genre: Chicago house, acid house, piano house, UK garage, deep house, Detroit techno, big beat,
  peak-time techno.
- Ear training: identifying a wrong note, a wrong drum, a wrong instrument or wrong timing by
  listening.

**Mathematics**
- Decimal fractions in use: 0.25, 0.5, 0.75 and 1 summing to exactly 4.
- Counting repeats, and multiplication as repetition (3 notes × 3 repeats = 9 notes).
- Number line intuition for pitch (bigger number = higher).

---

## 15. Misconceptions the design anticipates

Useful to know, because the site's structure is partly a response to them:

1. *"The computer plays all the lines at once."* Addressed by `sleep` from the very first
   demo, and by the note highway making time visible.
2. *"No `sleep` means nothing happens."* Level 4 turns this into a feature: lines with no
   `sleep` between them are how a drum and a note land together.
3. *"A loop is a kind of speed-up."* Level 2's demo counts the notes: six lines inside
   the loop make nine notes, and the loop body is what repeats.
4. *"Random means broken."* Level 6 names the behaviour — generative music — and asks the
   learner to play it twice deliberately to hear it change.
5. *"Two loops can't run at once."* Level 5 exists for this. Its demo locks a one-beat
   loop to a four-beat loop, and in the staged build a beat counter helps the learner make both
   of their loops exactly four beats long.
6. *"An error means I failed."* Every parser message offers the corrected line, and the
   blocks are always one tap away.
7. *"A bug is something the computer tells you about."* In the Club nothing crashes and no error
   appears; the code runs perfectly and plays the wrong thing. The learner has to hear the fault,
   then find the line that makes it.

---

## 16. Glossary for learners

- **BPM** — beats per minute; how fast the music goes.
- **Arpeggio** — a chord played one note at a time.
- **Bar** — four beats. Most loops in the Club are one bar long; a few are two.
- **Chip / block** — a button that writes a line of code for you.
- **Chord** — several notes played at the same time. In code, `play` lines with no `sleep`
  between them.
- **Combo** — how many right repairs in a row, with no wrong try in between.
- **Crew** — the six mentors, one for each Studio level.
- **Crowd hype** — the 0–100% meter in a live set; how much the crowd is enjoying it.
- **Four-on-the-floor** — a kick drum on every beat of the bar.
- **Glitch** — a line of code that breaks mid-set and has to be repaired live.
- **Lane** — one loop's column on the Club's repair screen. The one being repaired is YOUR LANE.
- **Live loop** — a loop that runs forever on its own, alongside other live loops.
- **MIDI note number** — the number in `play 60`; 60 is middle C, bigger is higher.
- **Note highway** — the falling-notes display; each shape is one sound.
- **Offbeat** — the gap halfway between two beats.
- **Record** — a track in the Club's crate. Also the bronze, silver or gold medal earned by
  performing it well.
- **Request** — something the crowd asks for during a set, with eight bars to do it.
- **Star** — one per phase of a Studio level; three per level.
- **Sonic Pi** — the free desktop application that uses this same code language.

---

## 17. What LoopLab deliberately does not do

Stated plainly, because it shapes how the site should be taught and described:

- It does not have pupil accounts, pupil passwords, profiles in the cloud, or password
  recovery. A class signs in with a code word and a first name.
- Without a class it does not collect, transmit or store anything off the device. With a
  class it keeps only what §12 lists, on LoopLab's own server. Neither way has analytics.
- It does not let children message, share with, or see each other.
- It does not have leaderboards or class rankings.
- It does not put a timer on any learning content, and there is nothing to lose or fail in
  the Studio.
- It does not mark a learner's own creative work wrong; the "Your turn" phases have goals to
  unlock, and explicitly *"no wrong answers."*
- It does not teach a simplified or invented language that would have to be unlearned.
- It does not require Sonic Pi to be installed, and does not require an internet connection
  after the first load, until Own Tracks.
- It does not include built-in lesson plans, worksheets or a printable command reference.
  The teacher-facing parts are the in-app report and, for a class, the teacher pages.

---

## 18. Classes, Own Tracks and the teacher pages

*Added 15 December 2026.*

### Signing in with a class
On "Who's playing?", **Join my class** asks the learner to pick their class from a list and
type the code word from the board, then shows the first names on that class list to tap. DJ
Loop says: *"Pick your class and type the code word from the board. Your stars, medals and
tracks are saved for you on any device, and your teacher can see them."* The map then shows
*"Saved to your class"*, or, with no connection, *"No internet: saved on this device, and sent
when it is back"*. A wrong code word gets *"That class code is not right. Check the word on the
board."* and a name not on the list gets *"That name is not on your class list. Ask your
teacher."* If the same child works on two devices, the two copies are merged rather than one
overwriting the other.

### Score and certificates
Every learner, with a class or without, has a **score out of 500** on the map: 10 for each
Studio star (180 in all), 10, 20 or 30 for a bronze, silver or gold medal on each Club record
(240), and 80 for Own Tracks. Nothing stores the total; it is worked out from the work each
time, so it cannot disagree with it.

There are **eight certificates**: one for each Studio level (three stars), one for the Club
(a medal on all eight records: *"I can find the bugs in eight dance tracks by ear, fix the
code and play every one live"*) and one for Own Tracks (all four steps: *"I can make my own
track in Sonic Pi, use feedback on it, and decide for myself what to change"*). Each is a
picture, A4 landscape, dark ink on a light sheet so a class set does not empty the printer.

### Own Tracks
Own Tracks opens once the learner has a medal on all eight Club records, or earlier if the
teacher switches it on for the class. Until then the map says *"Win a medal on all 8 Club
records to open it."* Echo & BPM introduces it: *"Now you make the music. Write a track in the
real Sonic Pi, save it here, get feedback from Gemini, then decide what to change. You are the
artist. Gemini has never heard your track."*

Four things earn its 80 points: **Make your own track in Sonic Pi** (30), **Bring back
Gemini's feedback** (10), **Decide what to do about it, and say why** (20) and **Remix your
track** (20).

Each track goes through four steps:
1. **Make, in Sonic Pi.** The real Sonic Pi 5 (its web version, from `sonic-pi.net`) opens
   inside the page as soon as the learner starts or opens a track. Only if it has not loaded after 15 seconds, or the
   learner taps *"Sonic Pi not loading?"*, does LoopLab offer to open it in its own tab. LoopLab cannot see
   inside it, so the learner selects all their code and copies it. Sonic Pi remembers the last
   code typed on that device, so on a shared machine the learner clears it first.
2. **Save, and check.** They paste the code into LoopLab, which checks that it reads as a
   complete track.
3. **Ask Gemini.** The prompt cards are picture tiles, with the same pictures as the Studio
   Artists cards. *Give me feedback* comes first and biggest: it asks Gemini for scores out
   of 5 for beat, notes, shape and code, the best thing, one thing to try next and a
   question, and tells it not to write any code. The other cards help with code. *Studio
   rules* goes first in that chat: it keeps Gemini to the sounds and commands LoopLab has
   taught, and makes it mark every changed line. Then there are cards to plan a new idea, add
   a bass, finish a melody, remix (a new beat, a new melody, build and drop, ask why) and get
   a clue without the answer. A card is a row of numbered, coloured steps to follow left to
   right, all on one screen: **First** (or **Listen**), **Fill in** the gaps, **Ask Gemini**
   (1. Copy prompt, with their saved code already in it; 2. Open Gemini, paste and send) and
   **Then**. The step to do now is lit and a finished step gets a tick. The full prompt stays
   out of sight unless they press *See the whole prompt*. The learner pastes Gemini's answer
   back into LoopLab.
4. **Decide what to change.** They choose to use Gemini's idea, change it, or say no to it,
   and write why. *"“Gemini said so” is not a reason. What did you hear?"*

A **remix** can start from one of their own tracks or from any Club record they have won.

### The teacher pages
At `looplab.heutalab.com/teacher`, behind one teacher password that is set on the server (not
the four-digit PIN of §11, which still works on each device). Up to twelve classes of up to
sixty first names, each with its own code word.

- **A class:** how many pupils have reached each stage, and a row per pupil with where they
  are now, their Studio stars, Club medals and Own Tracks steps, their score, certificates,
  minutes and when they last saved. A class link can be copied for the board.
- **A pupil:** their own tracks with Gemini's feedback and their decision and reason; the
  Studio and Club tables with minutes, tries, wrong tries and first and last dates; a private
  note the pupil never sees; renaming; and clearing all their work.
- **Nine success criteria,** each with a mark suggested from the work — Not started,
  Developing, Secure or Mastered — that the teacher can change: use `play` and `sleep` to make
  a tune; repeat music with a loop; build a beat with `sample`; choose an instrument with
  `use_synth`; run two `live_loop`s together; use `choose` or `rrand`; find and fix a bug by
  listening; make a track in Sonic Pi; use feedback to improve a track. For the six Studio
  criteria the rule is the same: Developing means the level is started, Secure means it is
  finished including the part with no help, and Mastered means the learner then used it in a
  track of their own.
- **Try it as a pupil:** three test pupils in a class of their own — Alex, who has done
  nothing yet; Sam, who has finished the Studio and the Club; and Noor, who has finished Own
  Tracks too. **Play as** opens the game signed in as one of them, so a teacher can see the
  start, the end of the game and Sonic Pi inside Own Tracks for themselves. A button puts all
  three back as they were. The home screen has a **Teacher settings** link at the bottom
  that leads back to these pages.
- **Creance:** class lists can be filled from Creance, and the success criteria and marks go
  straight into Creance: open it from this tab, press **Send the success criteria** once and
  **Send the marks** any time, and Creance shows what it will add before anything changes.
  Chrome and Edge can show Creance on the page or in its own tab; Safari and iPads use its
  own tab. Both can also be saved as files to upload in Creance, which is the way for Creance
  on an iPad's Home Screen or at trycreance.app, because those keep their own data.

