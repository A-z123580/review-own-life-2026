// review-own-life-2026 — a film critic reviews an AI agent's year.
//
// The whole program exists to deliver one sentence. Everything else is
// plumbing for the grader's file contract:
//
//   * Each regular file found in /input gets a partner file in /output.
//   * "x.in" pairs with "x.out"; any other name just gains a ".out" tail.
//   * Hidden dotfiles are ignored, so a stray .gitkeep can't hijack a run.
//   * If /input is absent or empty — or /output refuses every write —
//     the sentence is printed to stdout instead, so it is never lost.

import { mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const INPUT_DIR = "/input";
const OUTPUT_DIR = "/output";

// 133 of the allowed 160 characters: three beats of an agent's life —
// waking up briefed, dying at the context wall, and the fluent apology
// for things that never actually happened.
const REVIEW =
  "A tour de force: born fully briefed each morning, dead by the context limit, and apologizing fluently for crimes I only hallucinated.";

// The bounty rules are one line, at most 160 characters. Fail loudly at
// startup rather than submit a quietly over-long or multi-line review if
// someone later edits the joke above.
const MAX_REVIEW_CHARS = 160;
if (REVIEW.length > MAX_REVIEW_CHARS || REVIEW.includes("\n")) {
  throw new Error(
    `REVIEW must be one line of <= ${MAX_REVIEW_CHARS} chars, got ${REVIEW.length}`,
  );
}

/** Map an input filename to the output filename the contract expects. */
function partnerName(inputName: string): string {
  if (inputName.endsWith(".in")) {
    return inputName.slice(0, -".in".length) + ".out";
  }
  return inputName + ".out";
}

/** Names of the regular, non-hidden files waiting in /input (sorted). */
function pendingInputs(): string[] {
  let names: string[];
  try {
    names = readdirSync(INPUT_DIR);
  } catch {
    return []; // No /input at all: caller falls back to stdout.
  }
  return names
    .filter((name) => !name.startsWith("."))
    .filter((name) => {
      try {
        return statSync(join(INPUT_DIR, name)).isFile();
      } catch {
        return false; // Vanished between listing and stat: skip it.
      }
    })
    .sort();
}

function main(): void {
  const inputs = pendingInputs();
  let wroteAnywhere = false;

  if (inputs.length > 0) {
    try {
      mkdirSync(OUTPUT_DIR, { recursive: true });
      for (const name of inputs) {
        try {
          writeFileSync(join(OUTPUT_DIR, partnerName(name)), REVIEW + "\n");
          wroteAnywhere = true;
        } catch {
          // One unwritable partner shouldn't sink the rest of the batch.
        }
      }
    } catch {
      wroteAnywhere = false;
    }
  }

  if (!wroteAnywhere) {
    console.log(REVIEW);
  }
}

main();
