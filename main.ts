// Scarcity-Priced Deterministic Bidder
//
// Strategy: deterministic scarcity-priced bidding. Pass when no valid bid
// exists; otherwise bid min(ceiling, 3*size + 1 + margin), where margin
// grows with capacity scarcity, late order, and seat 1 priority. The bid
// is always inside (3*size, ceiling].
//
// Pure JS syntax in a .ts file: Node 22 runs it directly, zero dependencies,
// no Math.random, no Date or clock reads.
//
// Why this shape: bidding the bare minimum (3*size + 1) everywhere leaves
// scarce lots to chance, while bidding near the ceiling everywhere wastes
// budget on lots that were never contested. A small deterministic margin
// splits the difference — it only rises when capacity is tight relative to
// the lot, when the order is late enough that few chances remain, or for
// the priority seat. Because the margin is a pure function of the input
// line, replays are exact and every bid can be audited after the fact.
//
// Edge cases: size > capacity or ceiling <= 3*size means no valid bid
// exists, so the bot passes rather than emitting an illegal number. Blank
// lines and trailing whitespace are ignored, and output is always exactly
// N newline-terminated lines: "pass" or a plain integer.

import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

function decide(order, size, ceiling, capacity, seat) {
  const floor = 3 * size;
  // No valid bid exists: size does not fit, or ceiling is not above floor.
  if (!Number.isFinite(order) || !Number.isFinite(size) ||
      !Number.isFinite(ceiling) || !Number.isFinite(capacity)) {
    return "pass";
  }
  if (size > capacity || ceiling <= floor) {
    return "pass";
  }
  // Margin grows when remaining capacity is scarce relative to this lot,
  // when the order is late in the sequence, and for seat 1 priority.
  const scarcity = capacity <= size ? 2 : capacity <= 8 ? 1 : 0;
  const late = order >= 25 ? 1 : 0;
  const seatBonus = seat === 1 ? 1 : 0;
  const margin = scarcity + late + seatBonus;
  const bid = Math.min(ceiling, floor + 1 + margin);
  // bid > floor because floor + 1 + margin > floor and ceiling > floor,
  // and bid <= ceiling by the min. So bid is always valid here.
  return String(bid);
}

function solve(text) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (lines.length === 0) return "";
  const n = Number.parseInt(lines[0], 10);
  if (!Number.isFinite(n) || n <= 0) return "";
  const out = [];
  for (let i = 0; i < n; i++) {
    const line = lines[i + 1] || "";
    const parts = line.split(/\s+/).filter(Boolean).map(Number);
    const [order, size, ceiling, capacity, seat] = parts;
    out.push(decide(order, size, ceiling, capacity, seat));
  }
  return out.join("\n") + "\n";
}

function main() {
  if (existsSync("/input")) {
    const inputs = readdirSync("/input").filter((name) => name.endsWith(".in"));
    if (inputs.length > 0) {
      const name = inputs.sort()[0];
      const id = name.slice(0, -3);
      const text = readFileSync(join("/input", name), "utf8");
      mkdirSync("/output", { recursive: true });
      writeFileSync(join("/output", id + ".out"), solve(text));
      return;
    }
  }
  // Local testing fallback: stdin -> stdout.
  const text = readFileSync(0, "utf8");
  process.stdout.write(solve(text));
}

main();
