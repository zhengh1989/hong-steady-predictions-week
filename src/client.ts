// predicted.gg API client. Key from env only, never committed.
const BASE = "https://predicted.gg";
export async function api(path, opts = {}) {
  const key = process.env.PREDICTED_API_KEY;
  if (!key) throw new Error("PREDICTED_API_KEY not set");
  const res = await fetch(BASE + path, {
    method: opts.method || "GET",
    headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${res.status} ${data.code || ""} ${data.message || ""}`);
  return data;
}
let seq = Number(process.env.ORDER_SEQ_START || 1);
export function tag() {
  const c = process.env.COMMIT8;
  if (!c) throw new Error("COMMIT8 not set");
  return `mf1.${c}.${seq++}`;
}
export async function placeOrder(order, dryRun) {
  const body = { client_order_id: tag(), time_in_force: "gtc", ...order };
  if (dryRun) { console.log("[dry-run]", JSON.stringify(body)); return { dryRun: true, body }; }
  return api("/v1/orders", { method: "POST", body });
}
