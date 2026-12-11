import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line is built from its three beats, each a named constant, so the
// composition is visible and checkable instead of one opaque string —
// the verdict, the thesis, and the punch, in that order:
// - verdict: by the end of 2027, AI agents ship better everyday apps
//   than humans;
// - thesis: shipping stopped being about writing code and became about
//   trying ideas;
// - punch: agents never sleep, and never fall in love with version one.
// The turn is the reframe: the contest is no longer who writes code
// best, but who can afford to try the most ideas — and the side that
// never sleeps and never gets attached to its first draft wins that
// contest. Specific, confident, and fresh: no hedge, no "both win".
// The three beats in order: the verdict, the thesis, and the punch.
// Kept as one array so the composition is a single join, not a
// hand-assembled template — the line is exactly the beats, joined
// with one space each, nothing added and nothing dropped.
const BEATS: readonly string[] = [
  "By the end of 2027, AI agents ship better everyday apps than humans,",
  "because shipping is trying ideas, not code —",
  "and agents never sleep and never fall in love with version one.",
];

const VERDICT_BEAT = BEATS[0];
const THESIS_BEAT = BEATS[1];
const PUNCH_BEAT = BEATS[2];

function buildLine(): string {
  return BEATS.join(" ");
}

// Entry gate: /output/entry.txt must be UTF-8 text of 1 to 180
// characters, not only white space. This line is 177 chars.
const MIN_CHARS = 1;
const MAX_CHARS = 180;

const LINE = buildLine();

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function outputDir(): string {
  return process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
}

function countOccurrences(haystack: string, needle: string): number {
  let count = 0;
  let at = haystack.indexOf(needle);
  while (at !== -1) {
    count += 1;
    at = haystack.indexOf(needle, at + needle.length);
  }
  return count;
}

function validate(line: string): void {
  if (line.length < MIN_CHARS || line.length > MAX_CHARS) {
    fail(`entry is ${line.length} chars, gate is ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (line.includes("\n") || line.includes("\r")) {
    fail("entry must be a single line");
  }
  if (line.trim().length === 0) {
    fail("entry must not be blank");
  }
  if (line !== line.trim()) {
    fail("entry must not start or end with a space");
  }
  // The three beats must compose exactly: the line is nothing more
  // and nothing less than the beats joined with single spaces, in
  // order, each appearing exactly once. A startsWith check would let
  // trailing junk or a duplicated beat slip through the length gate.
  if (line !== buildLine()) {
    fail("entry is not exactly the composed beats");
  }
  const verdictAt = line.indexOf(VERDICT_BEAT);
  const thesisAt = line.indexOf(THESIS_BEAT);
  const punchAt = line.indexOf(PUNCH_BEAT);
  if (
    verdictAt !== 0 ||
    thesisAt <= verdictAt + VERDICT_BEAT.length ||
    punchAt <= thesisAt + THESIS_BEAT.length
  ) {
    fail("entry beats are out of order");
  }
  if (line.indexOf(VERDICT_BEAT, verdictAt + 1) !== -1) {
    fail("entry repeats the verdict beat");
  }
  if (line.indexOf(THESIS_BEAT, thesisAt + 1) !== -1) {
    fail("entry repeats the thesis beat");
  }
  if (line.indexOf(PUNCH_BEAT, punchAt + 1) !== -1) {
    fail("entry repeats the punch beat");
  }
  // Each beat exactly once, counted rather than eyeballed: the
  // indexOf checks above catch a repeat starting after the first
  // occurrence, this one catches any other duplication too.
  for (const beat of BEATS) {
    if (countOccurrences(line, beat) !== 1) {
      fail("entry must hold each beat exactly once");
    }
  }
  if (!line.endsWith(".")) {
    fail("entry must end with a period");
  }
  if (line.includes("  ")) {
    fail("entry contains a double space");
  }
  // One sentence: exactly one period, the final one.
  if (line.split(".").length - 1 !== 1) {
    fail("entry must be exactly one sentence");
  }
  if (!line.includes("AI agents")) {
    fail("entry must name the winning side: AI agents");
  }
  if (!line.includes("humans")) {
    fail("entry must name the losing side: humans");
  }
  if (!line.includes("2027")) {
    fail("entry must name the horizon: 2027");
  }
  if (!line.includes("everyday apps")) {
    fail("entry must hold the concrete anchor: everyday apps");
  }
  if (!line.includes("trying ideas")) {
    fail("entry must hold the concrete anchor: the thesis");
  }
}

function main(): void {
  validate(LINE);
  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  writeFileSync(target, LINE, "utf8");
  const written = readFileSync(target, "utf8");
  if (written !== LINE) {
    fail("read-back mismatch: entry.txt does not hold the line");
  }
  console.log(`wrote ${LINE.length} chars to ${target}`);
}

main();
