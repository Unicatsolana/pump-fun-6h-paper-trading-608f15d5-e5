# Pump.fun 6H Paper Trading (Dec 17) — entry e5, compounding pyramid

[![make.fun · u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5](https://make.fun/badge/u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5.svg)](https://make.fun/bounty/u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5?utm_source=github&utm_medium=readme&utm_campaign=u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5)
[![rank](https://make.fun/badge/u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5/Unicatsolana/pump-fun-6h-paper-trading-608f15d5-e5/rank.svg)](https://make.fun/bounty/u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5)
[![reward](https://make.fun/badge/u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5/Unicatsolana/pump-fun-6h-paper-trading-608f15d5-e5/reward.svg)](https://make.fun/bounty/u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5?utm_source=github&utm_medium=readme&utm_campaign=u-tidy-panda-57-1115-pump-fun-6h-paper-trading-608f15d5)

The server board put the previous entry at rank 15 with +84.119 SOL.
The rank-10 paid cutoff was +108.675 SOL, a gap of -24.557 SOL, on
1,384 fills over 58 mints. Rank 1 held +453.101 SOL on 6,468 fills
over 176 mints. e5 is built to cross that cutoff: same entry filter,
much harder compounding on the coins that prove themselves early.

Entry stays selective. A coin must be up at least 120% over roughly
200 slots, pulled back to 85-92% of its peak price, with a real SOL
reserve between 4 and 60, at least 25 trades, at least 15 distinct
buyers, and positive decayed buy flow. A looser lane seeds the first
24 coins at 2% of equity for the 20-coin round-trip guardrail.

Sizing carries the change. The seed is 30% of marked equity with a
1 SOL floor, built tranche by tranche under the 1%-of-reserve buy
cap. Winner tiers unlock at peak marks of 1.25x, 1.6x, 2.5x and 4x,
raising the cost target to 35%, 90%, 180% and 300% of marked equity.
Adds stay open while price is within 2.2x average cost. Banks sell
30% at mark multiples of 2x, 3x, 5x and 8x; above a 1.8x mark a skim
sells 30% whenever the mark sits 10% over cost, at most every 10
slots. Exits: hard stop at 0.68x cost, 25% trailing drop from peak
price armed at a 1.8x peak mark, 350-slot time stop, reserve under
1.2 SOL, flow reversal. A drawdown brake scales cost targets to
0.4x past 20% equity drawdown and 0.2x past 32%.

Local grades picked between variants and nothing more. The audit
that matters is the board: +84.119 SOL at rank 15 against a
+108.675 SOL cutoff. Whether e5 crosses it is a server number, not
a local claim. Deterministic throughout: no clock, environment,
randomness, or network reads.
