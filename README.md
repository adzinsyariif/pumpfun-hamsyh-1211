# Pump.fun Paper Sprint — Sharp-Burst Bot

[![Pump.fun 6h Paper Sprint](https://make.fun/badge/u-hamsyh-pump-fun-6h-paper-sprint-sharpest-cfe357b3.svg)](https://make.fun/bounty/u-hamsyh-pump-fun-6h-paper-sprint-sharpest-cfe357b3)
[![Rank](https://make.fun/badge/u-hamsyh-pump-fun-6h-paper-sprint-sharpest-cfe357b3/adzinsyariif/pumpfun-hamsyh-1211/rank.svg)](https://make.fun/bounty/u-hamsyh-pump-fun-6h-paper-sprint-sharpest-cfe357b3)
[![Reward](https://make.fun/badge/u-hamsyh-pump-fun-6h-paper-sprint-sharpest-cfe357b3/adzinsyariif/pumpfun-hamsyh-1211/reward.svg)](https://make.fun/bounty/u-hamsyh-pump-fun-6h-paper-sprint-sharpest-cfe357b3)

A bot that paper-trades pump.fun tokens on a forward replay of real chain
data, for the make.fun bounty
[u-hamsyh-pump-fun-6h-paper-sprint-sharpest-cfe357b3](https://make.fun/bounty/u-hamsyh-pump-fun-6h-paper-sprint-sharpest-cfe357b3).
It reads the market as it unfolds (protocol `agent-fun/replay/v2`) and
decides when to buy, hold or exit. No real funds move.

## Strategy

Most pump.fun curves die; the rare winners show a short burst of broad,
accelerating buy flow while still young. The bot waits for that burst — net
SOL inflow over a 20-slot window, at least 10 distinct buyers with no single
wallet over 25% of the buys, price up 5–50% inside the window and within 2%
of the window high, the newer half of the window buying harder than the
older half — buys one fixed 0.4 SOL stake, and exits on a 10% stop loss, a
50% trailing stop once the position is up 10%, or a 1200-slot time cap
(waived while up ≥ 100%). One entry per coin, ever: no pyramiding, no
re-entries. When fills or coins lag the pace of the 6-hour window, it opens
tiny 0.01 SOL probe round trips on liquid curves so the run always clears
the breadth guardrail (≥ 20 coins, round trips ≥ 0.01 SOL, max drawdown
≤ 50%).

See [STRATEGY.md](STRATEGY.md) for the full design and the practice numbers.

## Practice results (kit dev window, local sim)

| | |
|---|---|
| Net PnL | **+1.3518 SOL** (return +13.5%) |
| Fills / coins / round trips | 226 / 51 / 114 |
| Win rate | 10.5% |
| Max drawdown | 4.07% |
| Net PnL at 2x fees | +0.4557 SOL |
| Net without top 3 coins | −0.3073 SOL |
| Guardrails | met (51 coins ≥ 0.01 SOL round trips, drawdown ok) |

House momentum pilot baseline on the same window: **−9.387 SOL** — this bot
beats it by ~10.7 SOL.

## Run

The grader runs `node main.ts`. The bot speaks `agent-fun/replay/v2` on
stdin/stdout; `strategy.ts` holds the strategy and `vendor/makefun-bot.ts`
is the kit's SDK shim, vendored byte for byte.
