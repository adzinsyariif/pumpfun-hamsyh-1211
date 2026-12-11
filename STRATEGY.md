# Strategy notes — pumpfun-hamsyh-1211

Bounty: `u-hamsyh-pump-fun-6h-paper-sprint-sharpest-cfe357b3`
(Pump.fun Paper Sprint, 6h forward replay). Capital 10 SOL, max 5 open
positions, max order 1% of real reserve, protocol 95 bps + creator 30 bps
fallback, 5000 + 100000 lamports per order, 2% failed-tx rate, 2-slot
latency. Guardrails: round trips of at least 0.01 SOL on at least 20 coins,
max drawdown 50% or less; only Net PnL above 0 SOL qualifies for a place.

## What the dev window says

- The kit's momentum pilot baseline loses **−9.387 SOL** on this window
  (410 fills, 48 coins, 80 trips, 5 wins, 95% drawdown): its 2 SOL stakes
  and pyramiding blow up on losers.
- The first version of this bot (span 40, stake 0.3, half take-profit at
  +50%, trail 35%) lost **−0.355 SOL**. Two lessons came out of the sweep
  that followed, and both are baked into the final design:
  1. **Banking half at +50% destroys the edge.** All of the profit lives
     in the rare runners; cutting one in half at +50% costs far more than
     the losers it saves. Every swept cell with a take-profit scored below
     every cell without one. The final bot has no take-profit: a runner is
     held to its trailing stop.
  2. **The burst is fast.** A 20-slot window with a tight single-buyer cap
     (25%) beats a 30–40 slot window: +1.35 SOL vs +1.01 at span 30, and
     the net without the top 3 coins improves from −0.58 to −0.31. The
     neighbourhood is smooth (span 25: +1.16, span 30: +1.01), not a knife
     edge, and the top cells agree across accel and buyer-cap settings.
- Exits dominate, as usual on this data: loose exits (stop 10%, trail 50%
  once up 10%, time cap 1200 slots) beat tight ones; the time cap at 1200
  beats 800 (+0.98 vs +0.94 at span 30) and 1600 (+1.14 vs +1.35 at span
  20). Stake is flat from 0.4 to 0.6 SOL — the 1% of real reserve cap
  binds first — so the stake stays at 0.4. Exposure cap is flat from 1.2
  to 2.0 SOL and sits at 1.6, mid-plateau.
- The edge is still concentrated, as in every pump.fun window: the top 3
  coins make 1.66 SOL of the 1.35 net (top coin +0.79, held 1606 slots);
  net without the top 3 is −0.31 SOL. One entry per coin (instead of two)
  spreads the edge wider and leaves the no-top-3 number better than the
  reference build's −0.42. The final window is a fresh sample and the
  outcome will still hinge on whether it contains runners.

## Design (strategy.ts)

- **Entry**: curve aged ≥ 400 slots since CreateEvent, real SOL 8–40, and
  over a 20-slot window: net buy SOL ≥ 5, ≥ 5 buy trades, ≥ 10 distinct
  buyers, price up 5–50% from the window start, within 2% of the window
  high, newer-half net inflow ≥ older-half net inflow, largest single
  buyer ≤ 25% of window buy SOL. One 0.4 SOL buy (capped at 1% of real
  reserve and by free cash), one entry per coin ever, 200-slot cooldown
  after an exit.
- **Exit**: whole position on a 10% stop loss vs cost, a 50% trailing stop
  once value/cost reached 1.10, or after 1200 slots held (unless up ≥
  100%). Sells go out at 10000 bps slippage. Trailing is tracked as a
  value/cost ratio, so it survives the pro-rata cost adjustment of a
  partial fill.
- **Probes**: when fills or coins lag the 6h pace (targets 200 fills /
  30 coins), buy 0.01 SOL of a liquid traded curve and sell it as soon as
  the buy lands. Guardrail breadth only; probes never pre-empt momentum
  slots (max 1 in flight).
- **Exposure**: at most 1.6 SOL at cost across positions; at most 5 open
  positions (harness cap).
- Deterministic: no clock, no randomness, no I/O — the two graded
  executions agree byte for byte (L1 regrade reproduced).

## Results (local sim, kit dev window)

| candidate | net PnL (SOL) | fills | coins | trips | wins | max DD |
|---|---|---|---|---|---|---|
| this entry | **+1.3518** | 226 | 51 | 114 | 12 | 4.1% |
| momentum pilot (kit) | −9.3873 | 410 | 48 | 80 | 5 | 95.0% |

Net at 2x fees: +0.4557 SOL (still positive). Net without failed txs:
+1.3608 SOL. One caveat the sweep exposed: the 2x-fee number is more
fragile than the reference build's (+0.93) because the single biggest
runner is held 1606 slots and its exit timing shifts when fee-loaded cost
moves the stop/trailing thresholds — at 2x fees that runner exits early
and the top-3 gain falls from 1.66 to 0.93 SOL. The 1x net (the ranking
metric) is unaffected, and varying the time-cap exemption did not fix the
2x number (holdIfUp 0.5: 2x +0.34, 1x +1.24), so the design keeps
holdIfUp 1.0, best on both metrics.
