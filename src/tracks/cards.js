/* The prompts pupils copy into Gemini.

   From the Studio Artists cards, worded for one pupil instead of a team.
   {{gap}} is a blank they fill, with an example in it. {{code}} is their saved
   track. The rules card comes first in every new chat: it is what keeps Gemini
   to sounds and commands LoopLab has taught. */
export const CARDS = [
  {
    id: "feedback",
    group: "Judge my track",
    name: "Give me feedback",
    first: "Play your track once with your eyes shut. Decide what you like best before Gemini tells you.",
    prompt: `I am a student and I made this track in Sonic Pi. You can read my code, but you have not heard it. Do not write any code.

Judge my track for a 10 to 13 year old. Be kind and honest. Answer in plain text in exactly this shape. Replace each ? with a score from 1 to 5, and each reason with one short sentence:

LOOPLAB FEEDBACK
Beat: ?/5 - reason
Notes: ?/5 - reason
Shape: ?/5 - reason (how the track starts, builds and changes)
Code: ?/5 - reason (is it tidy, and does it use loops well)
Works well: the best thing, and the line it is on
Try next: one small change, and what I should listen for
Question: one question that makes me listen again

I wanted it to feel {{bouncy}}.

My track:
{{code}}`,
    then: "Copy Gemini's whole answer, then paste it into step 4.",
  },
  {
    id: "rules",
    group: "Start here",
    name: "Studio rules",
    first: "Open a new chat in Gemini. Send this before any card that asks for code.",
    prompt: `I am a student making music in Sonic Pi. I am the artist and you are my assistant. Follow these rules in every answer.

1. Change only what I ask for. Keep my speed, my loop names and everything else the same.
2. Put # NEW at the end of every line you add or change.
3. Give me the whole program in one code block, so I can paste it into Sonic Pi.
4. Use only sounds that are already in my code, or these.
Drums: :bd_haus, :sn_dolf, :drum_cymbal_closed, :drum_cymbal_open, :drum_cowbell, :perc_snap
Synths: :beep, :saw, :square, :tb303, :prophet, :pretty_bell, :piano
Effects: :reverb, :echo
5. Use only these commands: use_bpm, live_loop, play, sample, sleep, use_synth, with_fx, choose, rrand and repeats like 4.times do. The only options are amp:, release:, room: and mix:.
6. In every loop you write or change, the sleeps must add up to 4, 8 or 16 beats.
7. After the code, explain each change in one short sentence, in words a 10-year-old knows.
8. If I ask for a clue, a question or a plan, give me only that and no code.

If you understand, reply with the word Ready.`,
    then: "Wait for “Ready”. Then send your next card in the same chat.",
  },
  {
    id: "idea",
    group: "Make a new track",
    name: "Plan my idea",
    first: "Decide the style, the speed and the mood yourself.",
    prompt: `I want to make my own track. Do not write any code yet.

Style: {{house}}
Speed: {{122}} BPM
Mood: {{calm but mysterious}}
It should sound like: {{walking home in the rain}}

Ask me three questions about my idea, one at a time, and wait for each answer. Then give me a short plan that says what the drums, bass, chords and melody could each do. Finish with five notes that sound good together, written as Sonic Pi numbers between 55 and 72.`,
    then: "Write the five notes down. Cross out anything that doesn't fit your idea.",
  },
  {
    id: "bass",
    group: "Make a new track",
    name: "Add a bass",
    first: "Choose two or three of your notes. Take away 24 from each to make them low.",
    prompt: `Here is my track so far. Add one new loop called :bass. Use the synth {{:tb303}} and only these notes: {{33, 36, 40}}.

Leave gaps, so the kick drum has room. Do not change my other loops.

My track:
{{code}}`,
    then: "Play the drums and bass together. Move or remove one note by hand, then play it again.",
  },
  {
    id: "melody",
    group: "Make a new track",
    name: "Finish my melody",
    first: "Make a loop called :melody. Write its first four notes yourself, with a sleep after each one.",
    prompt: `Here is my track. The loop called :melody has the first four notes of my melody. Finish the melody so the loop lasts 8 beats. Keep my four notes at the start.

Use only these notes: {{57, 60, 62, 64, 67}}.
Do not change any other loop.

My track:
{{code}}`,
    then: "Play it three times. Change the last note by hand until the ending sounds right to you.",
  },
  {
    id: "beat",
    group: "Remix it",
    name: "New beat",
    first: "Play only your drums. Choose one word for how the beat should feel.",
    prompt: `Here is my track. Make one new version with a better beat. Change only the drum loops. Keep the bass, chords and melody exactly as they are.

I want the beat to feel {{bouncy}}.

My track:
{{code}}`,
    then: "Play the new version, then your own. Which one makes you want to move?",
  },
  {
    id: "tune",
    group: "Remix it",
    name: "New melody",
    first: "Find the loop that plays your melody. Write down the notes it uses.",
    prompt: `Start from my own track below. Make one new version with a better melody. Change only the loop called {{:melody}}.

Use only these notes: {{57, 60, 62, 64, 67}}.
I want the melody to feel {{brave}}.

My track:
{{code}}`,
    then: "Play the new melody on its own. Can you hum it back? If not, take a note out and try again.",
  },
  {
    id: "shape",
    group: "Remix it",
    name: "Build and drop",
    first: "Draw your track as a line. Mark where each part comes in.",
    prompt: `Start from my own track below. Make one new version with a better arrangement: an intro, a build, a main section and an ending. Keep every note and drum hit the same. Change only when each part starts and stops.

The first thing I hear should be {{the drums}}.
The biggest moment should be when {{the melody arrives}}.

For this job you may also use delay: to start a loop later, and stop if tick == to end a loop.

My track:
{{code}}`,
    then: "Listen to the whole track without stopping. Did the biggest moment feel big?",
  },
  {
    id: "why",
    group: "Remix it",
    name: "Ask why",
    first: "Choose your own favourite change before Gemini tells you its favourite.",
    prompt: `Look back at the new version you made for me. Choose the two changes that make the biggest difference.

For each one, tell me:
- what my track did before
- what it does now
- what I should listen for

Do not write any new code. Then ask me one question that would help me improve my own track.`,
    then: "Do you agree with Gemini? Keep only the changes you can hear a reason for.",
  },
  {
    id: "fix",
    group: "Fix it",
    name: "Give me a clue",
    first: "Check first: does every do have an end? Does every sound name start with a colon? Do the sleeps add up?",
    prompt: `My Sonic Pi code has a problem. Do not fix it for me.

I wanted it to: {{play the bass with the drums}}
What happened was: {{the bass drifts out of time}}
The error message says: {{no message}}

Tell me which line to look at and give me one clue. If I reply "another clue", give me one more. If I reply "show me", give me only the corrected line.

My code:
{{code}}`,
    then: "Fix the line yourself and run it.",
  },
];

/* A prompt as alternating text and gaps, so the screen can draw the blanks and
   the copy button can put the answers back. */
export function partsOf(prompt) {
  let n = 0;
  return prompt.split(/(\{\{[^}]+\}\})/).filter(Boolean).map((p) => {
    const m = p.match(/^\{\{(.+)\}\}$/);
    if (!m) return { text: p };
    return m[1] === "code" ? { code: true } : { gap: n++, example: m[1] };
  });
}
export const fillPrompt = (prompt, gaps, code) =>
  partsOf(prompt).map((p) => (p.code ? code || "(my code is missing)" : p.gap !== undefined ? (gaps[p.gap] || "").trim() || "____" : p.text)).join("");
