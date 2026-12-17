// make.fun entry: u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88
// Writes the entry program text to $MAKEFUN_OUTPUT_DIR/entry.txt (default /output).
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry is assembled from its four stages. Each section ends with a
// newline, and joining with "\n" puts exactly one blank line between them.

// 1. Read the JSON array of records from stdin.
const READ_INPUT = `const fs = require("node:fs");
const records = JSON.parse(fs.readFileSync(0, "utf8"));
`;

// 2. Deduplicate: the first record per id wins.
const DEDUPE = `// Keep only the first record seen for each id: later duplicates are ignored,
// even when they carry different data. A Map gives O(1) lookup per record.
const firstById = new Map();
for (const record of records) {
  if (!firstById.has(record.id)) firstById.set(record.id, record);
}
`;

// 3. Sort numerically by id with an overflow-free comparator.
const SORT = `// Sort by id as a number, so negatives come first and 2 precedes 10.
// The comparison form avoids any subtraction overflow on safe integers.
const sorted = [...firstById.values()].sort(
  (a, b) => (a.id > b.id) - (a.id < b.id)
);
`;

// 4. Emit the surviving records unchanged.
const WRITE_OUTPUT = `// Records are written back untouched, so every field is preserved.
process.stdout.write(JSON.stringify(sorted));
`;

const ENTRY = [READ_INPUT, DEDUPE, SORT, WRITE_OUTPUT].join("\n");

// Spec guards: fail loudly rather than emit a text that breaks the bounty rules.
function assertSpec(text: string): void {
  // Length must be 1..1000 characters.
  if (text.length < 1 || text.length > 1000) {
    throw new Error(`entry length ${text.length} outside 1..1000`);
  }
  // Must contain something other than whitespace.
  if (text.trim() === "") throw new Error("entry is only whitespace");
  // No blank lines before the first line of code.
  if (/^\s*\n/.test(text)) throw new Error("entry starts with blank lines");
  // Exactly one final newline, with no blank lines after the last line.
  if (!text.endsWith("\n") || text.endsWith("\n\n")) {
    throw new Error("entry must end with exactly one newline");
  }
  // LF line endings and no trailing whitespace, so the bytes stay exact.
  if (/\r|[ \t]\n/.test(text)) throw new Error("entry has CR or trailing whitespace");
}

assertSpec(ENTRY);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), ENTRY, "utf8");
