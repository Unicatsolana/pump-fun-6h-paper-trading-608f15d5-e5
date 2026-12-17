# Strategy notes — Pump.fun 6H Paper Trading Sprint (Dec 17), e5

Bounty `u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5`, paid 10, deadline 2026-12-17T20:55Z, fee $0.

## The board this entry has to beat

Server board at the e4 grade, 2026-12-17: rank 1 +453.101 SOL
(6,468 fills, 176 mints), rank 2 +427.440 SOL (10,732 fills, 141
mints), rank-10 cutoff +108.675 SOL (1,384 fills, 58 mints), this
entry's predecessor e4 rank 15 at +84.119 SOL. Gap to paid:
-24.557 SOL, about 29% more PnL than e4 produced. Rank 15 pays
nothing, so e5 does not protect a median outcome. It sizes up.

## What changed from e4, and what did not

The entry filter is untouched. Violent momentum only: up at least
120% over roughly 200 slots, price at 85-92% of peak, real reserve
4-60 SOL, at least 25 trades, at least 15 distinct buyers, positive
decayed inflow, age at most 3,000 slots. Tightening that filter
further and loosening it both graded worse locally; the filter was
not the gap. The gap was size on the winners.

- Seed: 12.5% of marked equity to 30%, 1 SOL floor.
- Winner tiers: peak-mark unlocks 1.4/2/3/4.5x to 1.25/1.6/2.5/4x;
  cost targets 12/35/90/180% of equity to 35/90/180/300%.
- Adds: open to 2.2x average cost instead of 1.65x.
- Banks: 30% at 2/3/5/8x marks instead of 40%, so a runner keeps
  more of itself compounding between rungs.

Unchanged: skim above 1.8x, hard stop 0.68x cost, 25% trail armed
at 1.8x peak mark, 350-slot time stop, reserve and flow exits,
drawdown brake 0.4x/0.2x past 20%/32%, breadth lane for the
20-coin guardrail.

## Local iteration, stated as local

Variants were graded on the kit dev window only to choose between
them. No local number is a gap, a rank prediction, or a claim on
the cutoff; the board numbers above are the audit. The chosen
point was the strongest local variant that kept guardrails, and
its neighbours were checked: seed 20% and 25% with the same tiers
graded lower, seed 35% broke the drawdown guardrail, stricter and
looser entry filters both graded lower, holding longer through
later banks and a wider trail graded lower. Full table in
TEST_RESULTS.md.

## Risk, stated plainly

Bigger seeds bleed faster in a quiet window and the drawdown
brake is the only thing between a 30% seed and the 50% guardrail.
If the final 6h has no violent runner this filter catches, e5
finishes worse than e4 did. That trade is the point: e4's shape
already proved it lands at rank 15, outside the money.
