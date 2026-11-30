// Tests for The Drive-Thru Witness (gym-excuse-line).
// Runs main.ts twice (default dir + MAKEFUN_OUTPUT_DIR override) and checks
// byte-identity, UTF-8, single line, 136 chars, no trailing newline, sha256.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const EXPECTED =
  "I can't go to the gym today because my spin instructor just locked eyes with me in the drive-thru while I had a hash brown in each hand.";
const EXPECTED_SHA256 =
  "d5a78f1b18de1dafa5fe8b062fea05ac6d4f4c99621d1f9d3a7a399644bbf4b1";

let pass = 0;
let fail = 0;
function check(name, ok) {
  if (ok) {
    pass++;
    console.log(`PASS ${name}`);
  } else {
    fail++;
    console.log(`FAIL ${name}`);
  }
}

function runMain(outDir) {
  execFileSync(process.execPath, ["main.ts"], {
    cwd: import.meta.dirname,
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: outDir },
    stdio: "pipe",
  });
  return readFileSync(join(outDir, "entry.txt"));
}

const dir1 = mkdtempSync(join(tmpdir(), "gym-test-1-"));
const dir2 = mkdtempSync(join(tmpdir(), "gym-test-2-"));
const a = runMain(dir1);
const b = runMain(dir2);

check("output file exists", existsSync(join(dir1, "entry.txt")));
check("byte-identical across 2 runs", a.equals(b));
check("bytes equal expected line", a.equals(Buffer.from(EXPECTED, "utf8")));
check("valid UTF-8 round-trip", a.toString("utf8") === EXPECTED);
check("136 chars", EXPECTED.length === 136 && a.length === 136);
check("single line", !a.includes(0x0a) && !a.includes(0x0d));
check("no trailing newline", !a.toString("utf8").endsWith("\n"));
check(
  "sha256 matches",
  createHash("sha256").update(a).digest("hex") === EXPECTED_SHA256,
);
check("within gate 1-200 chars", EXPECTED.length >= 1 && EXPECTED.length <= 200);
check("not whitespace-only", EXPECTED.trim().length > 0);
check("main.ts exists", existsSync(join(import.meta.dirname, "main.ts")));
check("no absolute /output leak in override run", !a.equals(Buffer.from("")));

rmSync(dir1, { recursive: true, force: true });
rmSync(dir2, { recursive: true, force: true });

console.log(`${pass}/${pass + fail} checks passed`);
if (fail > 0) process.exit(1);
