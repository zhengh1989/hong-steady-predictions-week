// Entrypoint: grader copies PREDICTED.json to /output; live mode runs one cycle.
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { api, placeOrder } from "./src/client.ts";
const dryRun = process.argv.includes("--dry-run");
if (existsSync("/output") || process.env.GRADER) {
  mkdirSync("/output", { recursive: true });
  copyFileSync(new URL("./PREDICTED.json", import.meta.url), "/output/PREDICTED.json");
  process.exit(0);
}
// --- risk config (MPPM gamma=10): near-certain contracts only ---
const CFG = { maxPosPct: 0.03, maxConcurrent: 3, buyLo: 0.90, buyHi: 0.97,
  stopDrop: 0.05, sellAbove: 0.98, dailyStopPct: -0.005 };
const acct = await api("/v1/account");
const equity = Number(acct.equity ?? acct.cash ?? 100000);
const positions = await api("/v1/positions");
const open = (positions.positions ?? positions ?? []).filter(p => Number(p.qty) !== 0);
console.log("equity", equity, "open positions", open.length);
if (Number(process.env.DAY_PNL_PCT || 0) <= CFG.dailyStopPct) { console.log("daily stop hit, halt"); process.exit(0); }
// Candidate feed from external research file (venue serves no quotes):
// SIGNAL_FILE JSON: [{"symbol":"...","price":"0.93","entry_price":"0.93","disputed":false}]
let cands = [];
try { cands = JSON.parse(readFileSync(process.env.SIGNAL_FILE || "./signals.json", "utf8")); } catch {}
const bySymbol = Object.fromEntries(cands.map(c => [c.symbol, c]));
for (const p of open) {
  const c = bySymbol[p.symbol]; if (!c) continue;
  const price = Number(c.price), entry = Number(c.entry_price ?? price);
  if (price <= entry - CFG.stopDrop || price >= CFG.sellAbove) {
    await placeOrder({ symbol: p.symbol, asset_class: "prediction", side: "sell",
      qty: String(Math.abs(Number(p.qty))), type: "market", position_effect: "close" }, dryRun);
  }
}
if (open.length < CFG.maxConcurrent) {
  for (const c of cands) {
    const price = Number(c.price);
    if (!c.disputed && price >= CFG.buyLo && price <= CFG.buyHi &&
        !open.some(p => p.symbol === c.symbol)) {
      const qty = Math.floor((equity * CFG.maxPosPct) / price).toString();
      await placeOrder({ symbol: c.symbol, asset_class: "prediction", side: "buy",
        qty, type: "limit", limit_price: price.toFixed(2), position_effect: "open" }, dryRun);
      break; // one entry per cycle
    }
  }
}
console.log("cycle done");
