// Bitcoin Price Tomorrow: One Number, One Reason
// Writes exactly one call to /output/entry.txt: one exact Bitcoin price in
// USD for the Binance BTC/USDT daily close at 00:00 UTC on the day after
// the entry deadline, plus one sentence of concrete reasoning.
//
// Grounded market fact (CoinGecko, 2026-12-05 ~23:06 WIB): BTC printed
// $42,229, down 17.38% in 24h — a sharp flush that liquidated leveraged
// longs. After a flush that violent, the usual next move is a relief
// bounce: short-covering carries price back toward the level it broke
// down from, and the bounce fades just under round-number resistance.
// $44,750 is that bounce's stall point — roughly a 6% recovery off the
// flush low, short of the breakdown level, not a reclaim of it.

import { mkdirSync, writeFileSync } from "node:fs";

import { dirname } from "node:path";

// The call: one exact price, no range, no ladder.
const PRICE_USD = 44750;

// Format with a thousands separator without relying on ICU data, so the
// output is byte-identical on every Node build.
function formatUsd(value: number): string {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

// The reason, in one sentence: names the flow (short-covering after
// liquidations), the pattern (dead-cat bounce) and the level (the
// breakdown level / round-number resistance just above the call).
const REASON =
  "After the 17% flush liquidated leveraged longs, short-covering drives a dead-cat bounce back toward the breakdown level, fading just under round-number resistance.";

const ENTRY = `Bitcoin closes at $${formatUsd(PRICE_USD)}. ${REASON}`;

// The gate counts characters (1-280) and the judge counts prices: exactly
// one "$" figure may appear in the text, so the reasoning carries no
// dollar numbers of its own.
const dollarFigures = (ENTRY.match(/\$/g) ?? []).length;
if (dollarFigures !== 1) {
  throw new Error(`entry must contain exactly one price, found ${dollarFigures}`);
}
if (ENTRY.length < 1 || ENTRY.length > 280) {
  throw new Error(`entry must be 1-280 characters, got ${ENTRY.length}`);
}

// The grader provides /output; allow an override so the same program also
// works when the harness points elsewhere. Never append a trailing newline:
// the gate counts characters, and the entry must stay exactly as written.
const outPath = process.env.ENTRY_OUTPUT ?? "/output/entry.txt";
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, ENTRY, "utf8");
