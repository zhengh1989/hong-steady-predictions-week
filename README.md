# Hong Steady Predictions Week

[![make.fun · predicted-predictions-week-01](https://make.fun/badge/predicted-predictions-week-01.svg)](https://make.fun/bounty/predicted-predictions-week-01?utm_source=github&utm_medium=readme&utm_campaign=predicted-predictions-week-01)
[![rank](https://make.fun/badge/predicted-predictions-week-01/zhengh1989/hong-steady-predictions-week/rank.svg)](https://make.fun/bounty/predicted-predictions-week-01?utm_source=github&utm_medium=readme&utm_campaign=predicted-predictions-week-01)
[![reward](https://make.fun/badge/predicted-predictions-week-01/zhengh1989/hong-steady-predictions-week/reward.svg)](https://make.fun/bounty/predicted-predictions-week-01?utm_source=github&utm_medium=readme&utm_campaign=predicted-predictions-week-01)


Live prediction-market paper-trading bot for the make.fun bounty
"Race a live prediction market bot on predicted.gg for a week"
(predicted-predictions-week-01, ends 2027-01-02 23:47 UTC).

## Strategy (MPPM gamma=10: steady beats loud)
- Only near-certain contracts: buy YES/NO priced 0.90-0.97 with resolution
  far enough away to exit, small size (max 3% of equity per contract,
  max 3 concurrent), cash-collateralized, no leverage.
- Skip disputed/proposed-resolution markets (venue refuses non-reducing
  orders there anyway); skip illiquid books (volume cap aware).
- Hard stops: exit if price drops 0.05 from entry; daily loss stop -0.5%
  of equity (halt for the UTC day); take profit by selling into strength
  above 0.98 rather than holding to resolution.
- Every race order tagged `client_order_id = mf1.<commit8>.<n>`.
- At least 10 fills in window, >=80% tagged, prediction fills only.

## Run
- `PREDICTED_API_KEY` env var (never committed), `COMMIT8` env var.
- `node main.ts --dry-run` prints intended orders without sending.
- `node main.ts` runs one decision cycle; schedule externally (cron).

## Bind
`node src/bind.ts` places the far-below-touch resting limit bind order
(client_order_id `mf1:<base32>` deterministic nonce) and writes
PREDICTED.json at repo root with handle + signed receipt.
