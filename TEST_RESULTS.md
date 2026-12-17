# Test results — e5, Pump.fun 6H Paper Trading (608f15d5)

Bounty `u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5`, paid 10, fee $0, deadline 2026-12-17T20:55Z.
Caps: 10 SOL capital, max 5 open positions, buy cap 1% of a coin's
real reserve per batch, 16 orders per batch, 2-slot fill latency.
Guardrails: round trip of at least 0.01 SOL on at least 20 coins,
max drawdown at most 50%, net PnL above zero for a prize.

## Audit against the server board

- Rank 1: +453.101 SOL, 6,468 fills, 176 mints.
- Rank 2: +427.440 SOL, 10,732 fills, 141 mints.
- Rank-10 paid cutoff: +108.675 SOL, 1,384 fills, 58 mints.
- Predecessor e4: rank 15, +84.119 SOL. Gap to cutoff -24.557 SOL.
- e5 answer: seed 12.5% to 30% of equity, winner tiers unlock at
  1.25/1.6/2.5/4x peak mark with cost targets 35/90/180/300% of
  equity, adds open to 2.2x average cost, banks 30% instead of 40%.
  Entry filter unchanged.
- Predicted rank: none claimed. Local grades do not predict the
  server board; the next board read after submit is the verdict.

## Local variant table (iteration tool only)

Dev window grades, `grade-local --driver process --worktree`.
These numbers chose the variant; they are not evidence about the
server cutoff.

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

Seed neighbours 28% and 32% graded +13.682 and +14.667 locally:
slot and cash ordering decides which runner gets sized, so the
local surface is jagged. e5 ships the structural change (bigger
seed, earlier and larger winner tiers, smaller banks), not a
claim that 30.0% is a magic point.
