// Pump.fun 6H Paper Trading Sprint (Dec 17), entry e5.
//
// Wiring only. All trading decisions live in strategy.ts; this file
// hands the strategy to the kit SDK shim in vendor/makefun-bot.ts
// and does nothing else.
//
// Harness terms: 10 SOL paper capital, at most 5 open positions,
// each buy capped at 1% of the coin's real SOL reserve per batch,
// 2-slot fill latency, scored on net PnL over a fresh 6h window,
// guardrails of at least 20 round-tripped coins and max drawdown
// at most 50%.
//
// e5 against the server board: e4 graded rank 15 at +84.119 SOL,
// rank-10 cutoff +108.675 SOL, gap -24.557 SOL. e5 keeps the e4
// entry filter (violent momentum, 8-15% pullback, reserve 4-60
// SOL) and changes sizing only: seed 30% of marked equity instead
// of 12.5%, winner tiers at 1.25/1.6/2.5/4.0x peak mark reaching
// 35/90/180/300% of equity in cost, adds open to 2.2x average
// cost, banks 30% at 2/3/5/8x marks. Rank 15 pays nothing; this
// entry is sized to cross the cutoff or fail trying.
//
// No clock, environment, randomness, or network reads anywhere in
// the entry. The same batch sequence always produces the same
// orders.

import { runBot } from './vendor/makefun-bot.ts';
import { createStrategy, DEFAULT_PARAMS } from './strategy.ts';

await runBot({ onBatch: createStrategy(DEFAULT_PARAMS) });
