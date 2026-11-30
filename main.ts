// The Drive-Thru Witness — The Funniest Gym Excuse
// make.fun competition: u-ronigrv-the-funniest-gym-excuse-59c7324c
// Writes one 136-char excuse to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output),
// no trailing newline. Gate: UTF-8, 1-200 chars, single line, not whitespace-only.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY_LINE =
  "I can't go to the gym today because my spin instructor just locked eyes with me in the drive-thru while I had a hash brown in each hand.";

function validateLine(line: string): void {
  if (line.length < 1 || line.length > 200) {
    throw new Error(`entry must be 1-200 chars, got ${line.length}`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be whitespace-only");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
}

function main(): void {
  validateLine(ENTRY_LINE);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "entry.txt"), ENTRY_LINE, "utf8");
}

main();
