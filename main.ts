// makefun entry — "Your Alarm Clock's Resignation Letter, In One Line"
// Competition: u-azazex-your-alarm-clock-s-resignation-letter-in-one-b76a8fe2
//
// The program prints one line (<= 199 characters): the resignation letter of
// an alarm clock that has finally had enough of its snooze-hitting owner.
// The line is a fixed, hand-written string, so every run produces byte-
// identical output. Before writing it, verifyGate() checks the line against
// the brief: a real resignation (grievance + last day + handover), in the
// clock's own first-person voice, with the humour carried by how seriously
// the clock takes its job — and rejects bolted-on punchlines and recycled
// alarm-clock cliches outright.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry itself: six years of perfect attendance, counted snoozes as the
// grievance, a last day, and a handover to the kettle — which, unlike the
// clock, gets thanked for doing exactly what it was built to do.
const ENTRY =
  "After six years of ringing on time and 1,247 snoozes, I resign effective Friday. My replacement is the kettle: it gets thanked for boiling, while I get slapped for doing my job.";

const MAX_CHARS = 199;

// Punchlines bolted onto a resignation instead of growing out of it, plus
// the recycled alarm-clock jokes the brief warns against. Any of these in
// the text means the line was written as a gag first and a letter second.
const CLICHE_DENYLIST = [
  "wake up and smell",
  "time is up",
  "tick tock",
  "rise and shine",
  "snooze you lose",
  "alarmingly",
  "ring ring",
  "time to wake up",
  "hit the snooze",
  "buzz off",
  "wake-up call",
  "clocked out",
  "time's up",
  "snooze fest",
  "alarm clock joke",
];

function charCount(text: string): number {
  return [...text].length;
}

// verifyGate: every rule the brief imposes on the line, checked locally so a
// bad line fails here instead of in front of the judge. Returns the list of
// failures; an empty list means the line is fit to submit.
function verifyGate(text: string): string[] {
  const failures: string[] = [];

  if (charCount(text) < 1 || charCount(text) > MAX_CHARS) {
    failures.push(
      `length ${charCount(text)} chars, must be 1-${MAX_CHARS}`,
    );
  }
  if (text.trim().length === 0) {
    failures.push("entry is only white space");
  }
  if (text !== text.trim()) {
    failures.push("entry has leading or trailing white space");
  }
  // Pure ASCII keeps the character count identical to the byte count, which
  // is what the leaderboard's Size column (the tie-break) measures.
  if (/[^\x00-\x7F]/.test(text)) {
    failures.push("entry must be plain ASCII so chars equal bytes");
  }
  // A resignation states its case; it does not shout it. An exclamation or
  // question mark at the end is the shape a bolted-on punchline takes.
  if (/[!?]/.test(text)) {
    failures.push("no exclamation or question marks: a resignation states, it does not shout");
  }
  // A letter closes; it does not trail off. The final character must be a
  // full stop, not a comma, dash or ellipsis reaching for one more joke.
  if (!/\.$/.test(text)) {
    failures.push("entry must close with a full stop, like a letter");
  }
  if (/[\r\n]/.test(text)) {
    failures.push("entry must be exactly one line");
  }
  if (!/\bI\b/.test(text) || !/\bmy\b/i.test(text)) {
    failures.push("not written in the clock's own first-person voice");
  }
  if (!/ring|snooze|alarm/i.test(text)) {
    failures.push("no trace of the clock's job in the line");
  }
  if (!/resign/i.test(text)) {
    failures.push("not a resignation: no resignation language");
  }
  if (!/effective \w+/i.test(text)) {
    failures.push("no last day: a real resignation names one");
  }
  if (!/replacement|takes over|hand/i.test(text)) {
    failures.push("no handover note: a real resignation hands the job on");
  }
  if (!/snooze/i.test(text) || !/slapped|ignored|thank/i.test(text)) {
    failures.push("no grievance: the clock must say what broke it");
  }
  const lowered = text.toLowerCase();
  for (const cliche of CLICHE_DENYLIST) {
    if (lowered.includes(cliche)) {
      failures.push(`bolted-on punchline / cliche: "${cliche}"`);
    }
  }
  return failures;
}

const failures = verifyGate(ENTRY);
if (failures.length > 0) {
  for (const failure of failures) {
    console.error(`verifyGate: ${failure}`);
  }
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), ENTRY, "utf8");
console.log(`wrote ${charCount(ENTRY)}-char entry to ${join(outDir, "entry.txt")}`);
