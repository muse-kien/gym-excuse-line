// Tests for The Drive-Thru Witness (gym-excuse-line).
// Runs main.ts twice (default dir + MAKEFUN_OUTPUT_DIR override) and
// checks the output is byte-identical to the expected 136-char line.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";

const EXPECTED =
  "I can't go to the gym today because my spin instructor just locked eyes with me in the drive-thru while I had a hash brown in each hand.";
const EXPECTED_SHA = createHash("sha256").update(EXPECTED, "utf8").digest("hex");

let passed = 0;
let failed = 0;
function check(name, ok, extra = "") {
  if (ok) {
    passed++;
    console.log(`PASS ${name}`);
  } else {
    failed++;
    console.log(`FAIL ${name} ${extra}`);
  }
}

function runMain(outDir) {
  execFileSync("node", ["main.ts"], {
    cwd: import.meta.dirname,
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: outDir },
    stdio: "pipe",
  });
}

// Run 1: temp dir.
const dir1 = mkdtempSync(join(tmpdir(), "gym-excuse-1-"));
runMain(dir1);
const out1 = join(dir1, "entry.txt");
const text1 = readFileSync(out1, "utf8");
check("output file exists", existsSync(out1));
check("byte-identical to expected line", text1 === EXPECTED);
check("valid UTF-8 (round-trip)", Buffer.from(text1, "utf8").toString("utf8") === text1);
check("single line, no newline chars", !text1.includes("\n") && !text1.includes("\r"));
check("136 characters", [...text1].length === 136, `got ${[...text1].length}`);
check("no trailing newline", !text1.endsWith("\n"));
check(
  "sha256 matches",
  createHash("sha256").update(text1, "utf8").digest("hex") === EXPECTED_SHA,
);
check("not whitespace-only", text1.trim().length > 0);
check("gate range 1-200 chars", [...text1].length >= 1 && [...text1].length <= 200);

// Run 2: different temp dir, must be byte-identical (deterministic).
const dir2 = mkdtempSync(join(tmpdir(), "gym-excuse-2-"));
runMain(dir2);
const text2 = readFileSync(join(dir2, "entry.txt"), "utf8");
check("stable across two runs", text2 === text1);
check(
  "stable sha256 across runs",
  createHash("sha256").update(text2, "utf8").digest("hex") === EXPECTED_SHA,
);

// Run 3: MAKEFUN_OUTPUT_DIR override respected (nested path).
const dir3 = join(mkdtempSync(join(tmpdir(), "gym-excuse-3-")), "nested", "out");
runMain(dir3);
const text3 = readFileSync(join(dir3, "entry.txt"), "utf8");
check("override MAKEFUN_OUTPUT_DIR respected", text3 === EXPECTED);

console.log(`\n${passed} passed, ${failed} failed`);
console.log(`expected sha256: ${EXPECTED_SHA}`);
if (failed > 0) process.exit(1);
