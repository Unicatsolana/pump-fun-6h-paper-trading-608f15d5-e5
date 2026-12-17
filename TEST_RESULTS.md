# Test results — e5, Pump.fun 6H Paper Trading (608f15d5)

Bounty `u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5`,
paid 10, fee $0, deadline 2026-12-17T20:55Z. Caps: 10 SOL capital,
max 5 open positions, buy cap 1% of a coin's real reserve per
batch, 16 orders per batch, 2-slot fill latency. Guardrails: a
round trip of at least 0.01 SOL on at least 20 coins, max
drawdown at most 50%, net PnL above zero for a prize.

## Audit against the server board

These are platform numbers, read off the board at the e4 grade on
2026-12-17. They are the only gap and the only cutoff in this
file. Nothing local below predicts a server rank.

- Rank 1: +453.101 SOL, 6,468 fills, 176 mints.
- Rank 2: +427.440 SOL, 10,732 fills, 141 mints.
- Rank-10 paid cutoff: +108.675 SOL, 1,384 fills, 58 mints.
- Predecessor e4: rank 15, +84.119 SOL.
- Gap e5 has to close: -24.557 SOL, roughly 29% more PnL than
  e4 produced, before the cutoff moves again.

What e4 got wrong, read off that board: its entry filter was not
the problem. A selective violent-momentum pullback filter reached
+84.119 SOL. The paid entries compounded harder on the coins that
moved first. e4 seeded 12.5% of equity and unlocked its largest
tier only at a 4.5x peak mark, so a runner spent its best slots
undersized, and 40% banks cut it down at every rung.

## The e5 change

- Seed 12.5% to 30% of marked equity, 1 SOL floor.
- Winner tiers unlock at 1.25x, 1.6x, 2.5x and 4x peak mark,
  down from 1.4x, 2x, 3x and 4.5x.
- Tier cost targets 35%, 90%, 180% and 300% of marked equity,
  up from 12%, 35%, 90% and 180%.
- Pyramid adds stay open to 2.2x average cost, up from 1.65x.
- Banks sell 30% at 2x, 3x, 5x and 8x marks, down from 40%.
- Entry filter, skim, stops, trail, time stop, reserve and flow
  exits, drawdown brake, and the breadth lane: unchanged.

Every signal is causal. Entry reads the trailing 200-slot return,
the pullback from the peak price seen so far, decayed buy flow,
trade and buyer counts, and the live reserve. Tier unlocks latch
on the best mark seen so far. No future batch, no clock, no
randomness, no network.

## Local variant table (iteration tool only)

Dev-window grades from `grade-local --driver process --worktree`
on this kit. They chose between variants. They are not a gap, not
a rank prediction, and not evidence about the server cutoff.

| Variant | Dev PnL SOL | DD% | fills/mints | ex-top3 | guardrails |
|---|---|---|---|---|---|
| e4 incumbent (seed 12.5%) | +25.138 | 26.3 | 687/37 | +11.87 | met |
| seed 25% only | +38.626 | 34.0 | 928/37 | +12.91 | met |
| seed 25% + early tiers | +38.695 | 36.5 | 981/37 | +10.96 | met |
| seed 20% + early tiers | +33.361 | 35.1 | 877/37 | +8.20 | met |
| seed 30% + early tiers | +41.844 | 36.9 | 984/37 | +12.24 | met |
| **seed 30% + early tiers + bank 30% (e5)** | **+42.105** | **36.9** | **985/37** | **+12.24** | **met** |
| seed 35% + early tiers | +11.706 | 52.6 | 687/37 | -0.93 | failed |
| stricter entry (ret200 1.6, flow 1.5, buyers 20) | +14.419 | 36.5 | 729/30 | -0.99 | met |
| looser entry (ret200 0.9, dip 0.82-0.95) | +6.589 | 44.3 | 872/51 | -4.83 | met |
| hold longer (late banks, wide trail, loose brake) | +35.371 | 45.0 | 1156/37 | +10.85 | met |
| tier targets raised again | +41.656 | 35.5 | 1175/37 | +12.30 | met |
| no skim | +37.827 | 36.5 | 979/37 | +10.96 | met |
| seed 28% / 32% neighbours | +13.682 / +14.667 | 37.5 / 38.7 | 884/37, 850/37 | +0.46 / +0.55 | met |

Read the neighbours honestly: the local surface is jagged. Slot
and cash ordering decides which runner gets sized before it
moves, so a two-point seed change can drop the dev grade by
28 SOL without the method changing. e5 ships the structural
change, bigger seed plus earlier and larger winner tiers plus
smaller banks, because the board says size on early winners is
what separates rank 15 from the paid places. It does not ship a
claim that 30.0% is a magic point.

Final local grade of the shipped files reproduced byte for byte
on regrade: 985 fills over 37 coins, 38 round trips, guardrails
met. The verdict that counts is the next server board read.
