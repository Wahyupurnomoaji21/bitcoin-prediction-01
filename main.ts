import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Bitcoin Prediction Price Tomorrow — entry program.
// Writes one short forecast (specific USD price for the 6 Dec 2026 close
// plus reasoning) to $MAKEFUN_OUTPUT_DIR/entry.txt and self-validates the
// competition gate: 1-280 UTF-8 characters, not only whitespace, and a
// specific dollar price present in the text.

const ENTRY =
  "Bitcoin closes 6 Dec at $52,000. A -9.4% day to $54,200 broke $55,000 support with momentum, and breakdowns this sharp usually follow through another 4% before buyers return. Wrong if price reclaims $55,000 — then the flush was a washout and $56,500 is next.";

function fail(message: string): never {
  throw new Error(`entry gate failed: ${message}`);
}

function main(): void {
  // Resolve our own location from import.meta.url so no path here depends
  // on the caller's working directory (the grader runs from elsewhere).
  const scriptPath = fileURLToPath(import.meta.url);
  const scriptDir = dirname(scriptPath);

  const text = ENTRY;
  if (text.trim().length === 0) fail("entry is empty or only whitespace");
  if (text.length < 1 || text.length > 280) {
    fail(`entry is ${text.length} characters, must be 1-280`);
  }
  if (!/\$\d{1,3}(,\d{3})+/.test(text)) {
    fail("entry has no specific dollar price (expected e.g. $52,000)");
  }
  if (!/6 Dec/.test(text)) {
    fail("entry does not name the 6 Dec close");
  }
  const sentences = text.split(/(?<=[.!?])\s+/).filter((s) => s.length > 0);
  if (sentences.length < 2) {
    fail("entry needs a price plus at least one sentence of reasoning");
  }
  if (Buffer.from(text, "utf8").toString("utf8") !== text) {
    fail("entry is not valid UTF-8 text");
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, text, "utf8");
  console.log(
    `wrote ${outPath} (${text.length} chars) from ${scriptDir}`,
  );
}

main();
