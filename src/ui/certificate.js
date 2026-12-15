/* Draws a certificate as a picture, A4 landscape.

   One picture does every job: it is what they see, what they save to an iPad's
   photos, and what prints. It is dark ink on a light sheet so thirty of them do
   not empty the classroom printer. */
import { AMP, CREW } from "../data/crew.js";
import { CAN_DO } from "../state/report.js";
import { CERTS, MAX } from "../state/score.js";

const W = 1684;
const H = 1191;
const INK = "#15181b";
const SOFT = "#4c555b";
const UI = '"Atkinson Hyperlegible Next"';
const CODE = '"JetBrains Mono"';

const image = (src) =>
  new Promise((done) => {
    const i = new Image();
    i.onload = () => done(i);
    i.onerror = () => done(null); // a missing picture must not cost a child the certificate
    i.src = src;
  });

export function certText(id) {
  const c = CERTS.find((x) => x.id === id);
  if (c.kind === "level") {
    const skill = CAN_DO[c.level].text.replace(/`/g, "");
    return { eyebrow: `Studio level ${c.level + 1}`, title: c.title, line: skill, art: CREW[c.level].art, signed: CREW[c.level].name };
  }
  if (c.kind === "club")
    return { eyebrow: "The Club", title: "The whole crate", line: "I can find the bugs in eight dance tracks by ear, fix the code and play every one live", art: AMP.art, signed: "Amp" };
  return { eyebrow: "Own Tracks", title: "Sonic Pi artist", line: "I can make my own track in Sonic Pi, use feedback on it, and decide for myself what to change", art: CREW[5].art, signed: "Echo & BPM" };
}

/* Shrinks a long name to fit rather than running it off the sheet. */
function fit(g, text, weight, size, face, max) {
  let s = size;
  do g.font = `${weight} ${s}px ${face}`;
  while (g.measureText(text).width > max && (s -= 4) > 24);
}
function wrap(g, text, x, y, max, lead) {
  let line = "";
  for (const w of text.split(" ")) {
    if (line && g.measureText(`${line} ${w}`).width > max) {
      g.fillText(line, x, y);
      y += lead;
      line = w;
    } else line = line ? `${line} ${w}` : w;
  }
  g.fillText(line, x, y);
  return y;
}

export async function drawCertificate({ id, name, cls, date, score }) {
  const t = certText(id);
  await Promise.all([document.fonts.load(`800 90px ${UI}`), document.fonts.load(`500 24px ${CODE}`)]).catch(() => {});
  const art = await image(t.art);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  g.fillStyle = "#fbfaf4";
  g.fillRect(0, 0, W, H);
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.strokeRect(48, 48, W - 96, H - 96);

  // a row of notes along the foot, the way the game draws them
  const notes = ["#ff4386", "#ffad70", "#ffc45f", "#6de0e7", "#b7a4ef"];
  for (let i = 0; i < 38; i++) {
    const h = 14 + ((i * 29) % 46);
    g.fillStyle = notes[(i * 3) % 5];
    g.fillRect(72 + i * 40.6, H - 72 - h, 30, h);
  }

  const x = 130;
  const max = 960;
  g.fillStyle = INK;
  g.textBaseline = "alphabetic";
  g.font = `500 26px ${CODE}`;
  g.fillText("LOOPLAB CERTIFICATE", x, 170);
  g.fillStyle = SOFT;
  g.fillText(t.eyebrow, x, 212);

  g.fillStyle = INK;
  fit(g, name, 800, 128, UI, max);
  g.fillText(name, x, 390);
  g.fillStyle = SOFT;
  g.font = `400 38px ${UI}`;
  g.fillText("finished", x, 462);
  g.fillStyle = INK;
  fit(g, t.title, 750, 78, UI, max);
  g.fillText(t.title, x, 556);
  g.font = `400 38px ${UI}`;
  const end = wrap(g, `${t.line}.`, x, 640, max, 52);

  g.font = `500 28px ${CODE}`;
  g.fillStyle = INK;
  const when = new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  g.fillText(when + (cls ? `   ${/^(class|year)\b/i.test(cls) ? "" : "Class "}${cls}` : ""), x, Math.max(end + 110, 860));
  g.fillStyle = SOFT;
  g.fillText(`Score ${score} of ${MAX.total}`, x, Math.max(end + 156, 906));

  const s = 400;
  const ax = W - 130 - s;
  if (art) {
    g.drawImage(art, ax, 230, s, s);
    g.lineWidth = 4;
    g.strokeRect(ax, 230, s, s);
  }
  g.fillStyle = INK;
  g.font = `750 40px ${UI}`;
  g.textAlign = "center";
  g.fillText(t.signed, ax + s / 2, 230 + s + 62);
  g.textAlign = "left";
  return c;
}
