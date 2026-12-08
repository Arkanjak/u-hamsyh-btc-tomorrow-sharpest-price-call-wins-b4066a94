// BTC Tomorrow — Sharpest Price Call Wins (make.fun).
//
// A small program that writes tomorrow's BTC call — one coherent thesis in
// two sentences: direction + target, the single key catalyst, and an exact
// invalidation level — to /output/entry.txt.
//
// No network: the thesis is embedded in this file and only the calendar
// date is computed at runtime, so the call always names the correct
// "tomorrow" and both graded runs produce the same text.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Market snapshot, 8 Dec 2026 (UTC): BTC ~$47,500, rebounding hard from
// the 5 Dec quantum-scare panic low of ~$40,900. 6 Dec closed +8.0%,
// 7 Dec closed +2.1% at ~$47,200. Next supply sits near the 3 Dec close
// of ~$52,850; the rebound's base is the 7 Dec low of ~$45,600.
const THESIS = {
  direction: "higher",
  target: 52000,
  catalyst:
    "dip buyers and short covering keep driving the rebound off the $40,900 quantum-scare low",
  invalidation: 45600,
  invalidationRule: "a daily close below",
};

function tomorrowLabel(now: Date): string {
  const t = new Date(now);
  t.setUTCDate(t.getUTCDate() + 1);
  return t.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function buildCall(now: Date): string {
  const label = tomorrowLabel(now);
  const target = THESIS.target.toLocaleString("en-US");
  const invalid = THESIS.invalidation.toLocaleString("en-US");
  return (
    `Tomorrow (${label}), BTC pushes ${THESIS.direction} toward $${target} as ${THESIS.catalyst}. ` +
    `The call is dead on ${THESIS.invalidationRule} $${invalid}.`
  );
}

// The gate only accepts 1-400 chars, but the judge only scores a call that
// is one coherent thesis: exactly two sentences, naming BTC, the target
// and the invalidation price. Fail loudly instead of shipping a weak call.
function validate(call: string): void {
  if (call.length < 1 || call.length > 400) {
    throw new Error(`call length ${call.length} is outside the 1-400 gate`);
  }
  const sentences = call.split(".").filter((s) => s.trim().length > 0);
  if (sentences.length !== 2) {
    throw new Error(`expected exactly 2 sentences, got ${sentences.length}`);
  }
  for (const needle of ["BTC", "$52,000", "$45,600"]) {
    if (!call.includes(needle)) {
      throw new Error(`call is missing required element: ${needle}`);
    }
  }
}

const call = buildCall(new Date());
validate(call);
mkdirSync("/output", { recursive: true });
writeFileSync(join("/output", "entry.txt"), call, "utf8");
console.log(call);
