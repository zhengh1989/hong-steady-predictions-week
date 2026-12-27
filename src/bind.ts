// Bind-by-receipt: far-below-touch resting limit order, writes PREDICTED.json.
// Usage: PREDICTED_API_KEY=... HANDLE=... BIND_SYMBOL=... node src/bind.ts
import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { api } from "./client.ts";
const handle = process.env.HANDLE;
const symbol = process.env.BIND_SYMBOL;
if (!handle || !symbol) throw new Error("HANDLE and BIND_SYMBOL required");
// deterministic nonce mf1:<base32>
const digest = createHash("sha256").update(handle + ":" + symbol).digest();
const b32 = "abcdefghijklmnopqrstuvwxyz234567";
let nonce = ""; for (const b of digest.subarray(0, 10)) nonce += b32[b % 32];
const order = {
  client_order_id: `mf1:${nonce}`,
  symbol, side: "buy", type: "limit", time_in_force: "gtc",
  qty: process.env.BIND_QTY || "1",
  limit_price: process.env.BIND_PRICE || "0.01", // far below touch: must not fill
  ...(process.env.BIND_ASSET_CLASS ? { asset_class: process.env.BIND_ASSET_CLASS } : {}),
  ...(process.env.BIND_INSTRUMENT_TYPE ? { instrument_type: process.env.BIND_INSTRUMENT_TYPE } : {}),
};
const res = await api("/v1/orders", { method: "POST", body: order });
writeFileSync(new URL("../PREDICTED.json", import.meta.url),
  JSON.stringify({ handle, bind_order: order, receipt: res.receipt ?? res }, null, 2));
console.log("PREDICTED.json written for", handle);
