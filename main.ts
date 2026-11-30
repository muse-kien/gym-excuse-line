// The Drive-Thru Witness — The Funniest Gym Excuse
// make.fun competition: u-ronigrv-the-funniest-gym-excuse-59c7324c
// Writes one line, the funniest excuse for skipping the gym today,
// to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output/entry.txt).
// Gate: UTF-8 text, 1-200 characters, not whitespace-only, single line.

import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

// The entry line: one excuse for skipping the gym today.
// 136 characters, single line, no trailing newline in the output.
const ENTRY_LINE =
  "I can't go to the gym today because my spin instructor just locked eyes with me in the drive-thru while I had a hash brown in each hand.";

function validateLine(line: string): void {
  const chars = [...line].length;
  if (chars < 1 || chars > 200) {
    throw new Error(`entry must be 1-200 characters, got ${chars}`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
}

function validateOutput(outPath: string, expected: string): string {
  const back = readFileSync(outPath, "utf8");
  if (back !== expected) {
    throw new Error("verification failed: output differs from the entry line");
  }
  return createHash("sha256").update(back, "utf8").digest("hex");
}

function main(): void {
  validateLine(ENTRY_LINE);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY_LINE, "utf8");

  // Verify byte-identity: re-read and confirm the exact bytes we wrote.
  const sha = validateOutput(outPath, ENTRY_LINE);
  console.log(
    `wrote ${outPath} (${[...ENTRY_LINE].length} chars, sha256 ${sha})`,
  );
}

main();
