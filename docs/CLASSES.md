# Classes, scores and Own Tracks

Added December 2026. LoopLab used to send nothing anywhere. It still sends
nothing for a child who plays without a class. A child who signs in with a class
code has their work saved to LoopLab's own class server, so it follows them to
any device and their teacher can see it.

## What is stored

| Stored | Not stored |
| --- | --- |
| Class names and code words | Surnames, emails, ages, photos |
| First names (with an initial where two match) and optional nicknames | Pupil passwords |
| Stars, medals, certificates, time spent, tries, wrong tries | Anything typed inside the Sonic Pi frame, until the pupil pastes it into LoopLab |
| Own tracks: code, pasted Gemini feedback, the pupil's decision and reason | Anything typed into Gemini |
| The teacher's marks and private notes | |

The teacher can clear one pupil, or delete a class and everything in it.

## The two outside sites

- **sonic-pi.net**: the real Sonic Pi, shown in a frame on an Own Tracks track
  as soon as the pupil starts or opens one. It is Sam Aaron's site (AGPL). LoopLab shows it and
  contains none of its code. It remembers the last code typed on the device.
- **gemini.google.com**: a link only.

A school filter has to allow both.

## Score and marks

500 points: Studio 180 (10 a star), Club 240 (bronze 10, silver 20, gold 30), Own
Tracks 80 (`src/state/score.js`). Suggested marks are in `src/state/assess.js`.
Nothing stores a total or a suggested mark: both are worked out from the work.

## Trying it as a pupil

Teacher pages, **Try it as a pupil**: makes a class called "Test pupils" with
Alex (nothing done), Sam (Studio and Club done, Own Tracks open and empty) and
Noor (everything done, Own Tracks included). **Play as** signs this device in as
that pupil and opens the game; Teacher settings at the bottom of the home screen
comes back. **Put all three back** remakes their work. The work comes from
`src/teacher/demo.js`, which `test/seed-finished-pupil.mjs` also uses. The class
code word is random, so no child can guess it, and "test" keeps the class out of
the Creance marks file.

## Creance

Two sheets, made on the teacher pages under Creance: the success criteria, once,
and the marks, any time. Creance has no server, so nothing is sent automatically.

They cross in one of two ways, and Creance reads both the same and asks before it
adds anything:

- **Straight in:** Open Creance here (Chrome and Edge) or in its own tab (any
  browser), then Send the success criteria and Send the marks. The sheet crosses
  inside the browser. Safari and iPads get only the tab, because they give a
  framed Creance an empty store. Creance on an iPad's Home Screen, or at
  trycreance.app, keeps its own data and needs the files.
- **As files**, the same route as the Year 4 game maker:

1. **Classes:** Set up classes, Fill the classes from Creance. Creance matches a
   mark on class and first name, or first name and one initial.
2. **Once:** `docs/Creance - LoopLab criteria.csv` through Setup, Prefer a
   spreadsheet?, Upload it back. Adds the topic LoopLab under Computing.
3. **Any time:** the marks file, through Upload marks.

The nine refs in `src/state/refs.js` are how Creance finds a criterion. Reword
the text freely; never change a ref once marks exist. After changing either file:

```bash
CREANCE_DIR=~/Creance_Classroom_Helper node test/creance-live.mjs
```

## Going live the first time

From a clean copy of the commit, in this order:

```bash
npx wrangler d1 create looplab          # put the id it prints in wrangler.jsonc
npx wrangler d1 migrations apply DB --remote
npx vite build && npx wrangler deploy
npx wrangler secret put TEACHER_PASSWORD   # long: it opens every class
```

Until the password is set the teacher pages answer "no teacher password is set".
The privacy wording on heutalab.com/looplab/ has to change in the same hour.

## Trying it here

```bash
printf 'TEACHER_PASSWORD=local-test-only\n' > .dev.vars
npx wrangler d1 migrations apply DB --local
npx vite build && npx wrangler dev --port 5180
npm test
node test/server-live.mjs      # with wrangler dev running
```
