/**
 * The Microwave's Best Excuse — entry program.
 *
 * The bounty asks for exactly one line (at most 280 characters): the excuse
 * the microwave offers when the food comes out cold while the plate has
 * been turning the whole time. This program is the delivery mechanism:
 *
 *   1. It reads the excuse from `entry.txt`, which lives next to this file,
 *      so the line itself stays human-readable and editable on its own.
 *   2. It checks the competition gate before writing anything:
 *        - the line is 1-280 characters long (counted in Unicode code
 *          points, so an em dash or an accented letter counts once),
 *        - it is exactly one line (no CR or LF anywhere inside it),
 *        - it is not empty and not only whitespace.
 *   3. It writes the line to `$OUTPUT_DIR/entry.txt` (default `/output`),
 *      creating the output directory first if it does not exist yet.
 *
 * Node standard library only — no third-party imports, no network, no
 * side effects beyond the single output file. Any gate failure exits
 * non-zero with a plain error message on stderr.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// --- configuration -------------------------------------------------------

/** Longest line the gate allows, in Unicode code points. */
const MAX_CHARS = 280;

/** Shortest line the gate allows (a line must contain something). */
const MIN_CHARS = 1;

/** Where the finished entry goes; overridable for local testing. */
const OUTPUT_DIR = process.env.OUTPUT_DIR ?? "/output";

// --- helpers -------------------------------------------------------------

/** Fail loudly: print the reason on stderr and exit non-zero. */
function fail(reason: string): never {
  console.error(`error: ${reason}`);
  process.exit(1);
}

/**
 * Count a string in Unicode code points, not UTF-16 code units, so that
 * characters outside the basic multilingual plane count as one each.
 */
function charCount(text: string): number {
  return [...text].length;
}

/**
 * Read the excuse from the entry.txt sitting beside this script, wherever
 * the script is run from, and strip one trailing line ending if present
 * (the file itself ends with a newline; the entry must not contain one).
 */
function readExcuse(): string {
  const scriptDir = dirname(fileURLToPath(import.meta.url));
  const sourcePath = join(scriptDir, "entry.txt");
  let raw: string;
  try {
    raw = readFileSync(sourcePath, "utf8");
  } catch {
    fail(`could not read ${sourcePath}`);
  }
  return raw.replace(/\r\n$/, "").replace(/\n$/, "");
}

/** Check the competition gate; fail with a specific message on any breach. */
function validateGate(line: string): number {
  const chars = charCount(line);
  if (line.trim().length === 0) {
    fail("entry line is empty or only whitespace");
  }
  if (/[\r\n]/.test(line)) {
    fail("entry must be a single line (contains CR or LF)");
  }
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    fail(`entry is ${chars} characters, must be ${MIN_CHARS}-${MAX_CHARS}`);
  }
  return chars;
}

// --- main ----------------------------------------------------------------

const excuse = readExcuse();
const chars = validateGate(excuse);

mkdirSync(OUTPUT_DIR, { recursive: true });
const outPath = join(OUTPUT_DIR, "entry.txt");
writeFileSync(outPath, excuse + "\n", "utf8");

console.log(`wrote ${outPath} (${chars} characters)`);
