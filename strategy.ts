// e5: selective entry, compounding size. pumpfun-replay/v2.
//
// The server board is the audit. e4 graded rank 15 at +84.119 SOL;
// the rank-10 paid cutoff sat at +108.675 SOL on 1,384 fills over
// 58 mints, and rank 1 held +453.101 SOL on 6,468 fills over 176
// mints. The gap is -24.557 SOL. e4's filter found the coins; its
// sizing left them too small. e5 keeps the filter and sizes up.
//
// Entry, unchanged from e4: a coin up at least 120% over roughly
// 200 slots, pulled back to 85-92% of its peak price, real reserve
// 4-60 SOL, at least 25 trades, at least 15 distinct buyers,
// positive decayed buy flow, age at most 3,000 slots. Buying the
// peak print pays the top tick of the first wave; a dip under 85%
// of peak on a pump.fun curve is usually the dump starting. A
// looser lane seeds the first 24 coins at 2% of equity so the
// 20-coin round-trip guardrail holds without touching the main
// lane's slots.
//
// Sizing, the e5 change: seed 30% of marked equity, 1 SOL floor,
// built tranche by tranche under the 1%-of-reserve per-batch buy
// cap. Winner tiers unlock at peak marks of 1.25x, 1.6x, 2.5x and
// 4x and raise the cost target to 35%, 90%, 180% and 300% of
// marked equity. Adds stay open while price is within 2.2x average
// cost and at least 70% of peak price. A flat seed never gets
// tier size; a coin that already paid gets sized like it matters.
//
// Harvest: banks sell 30% at mark multiples of 2x, 3x, 5x and 8x.
// Above a 1.8x mark, a skim sells 30% whenever the mark sits 10%
// over cost, at most every 10 slots, recycling cash into the next
// seed while a stub keeps riding.
//
// Exits: hard stop at 0.68x cost, 25% trailing drop from peak
// price armed at a 1.8x peak mark, 350-slot time stop for a
// position that never moved, reserve collapse under 1.2 SOL, and
// decayed-flow reversal under -8 with price under 85% of peak.
// The drawdown brake scales every cost target to 0.4x past 20%
// equity drawdown and 0.2x past 32%; it shrinks new risk without
// forcing exits into a mark plunge.
//
// Sells are chunked so the quoted SOL out stays under the real
// reserve; the harness rejects a sell whose quote exceeds it.
// Causal throughout: decisions read batch slots and events only,
// no clock, environment, randomness, or network, and no future
// price ever enters a signal. The same batch sequence always
// produces the same orders.

// Why the pullback band is 8-15% (dipMax 0.92, dipMin 0.85):
// The e1 version bought the peak print itself (dipMax 1.0) and graded
// +40.28 SOL dev. Requiring price at or under 92% of peak, while still
// at or over 85% of peak, was the one axis that beat e1 on every
// failed-tx key in the e2 tournament. The neighbourhood matters:
// dipMax 0.91/0.92/0.93 sim means were +51.41/+53.05/+51.66 against
// e1 at +46.81, while 0.90 fell to +45.27 and 0.94 to +44.41. That
// shape is a plateau around 0.92, not a spike on one lucky print.
// The economics: a coin up 120%+ over 200 slots that has already
// given back 8-15% has shown both violent demand and a first wave
// of sellers absorbed without breaking the move. Buying the exact
// peak pays the top tick of that first wave and eats the pullback
// at full seed size. Waiting for a deeper dip (under 85% of peak)
// flips the signal: the event study showed coins under 0.5x peak
// keep falling (-7.6% forward 200 slots), so a deep dip on a
// pump.fun curve is usually the start of the dump, not a discount.
// The band is deliberately narrow. Most batches no coin qualifies,
// and that is fine: 37 coins traded in the dev grade, 37 round
// trips, and the guardrail only asks for 20. Entries are scarce
// because the signal is scarce; loosening the band to trade more
// was tested through the breadth lane and graded worse per coin.

import type { BotState, Batch, OrderInput } from './vendor/makefun-bot.ts';

export interface Params {
  // entry filter
  rMin: number;
  rMax: number;
  minTrades: number;
  minBuyers: number;
  minBuyShare: number;
  flowMin: number;
  flowHalfLife: number;
  maxAge: number; // slots since creation, 0 = no limit
  launchMultMin: number; // price >= launch price * this
  dipMin: number; // price >= peakPrice * this
  dipMax: number; // price <= peakPrice * this
  ret50Min: number; // -9 = off
  ret200Min: number; // -9 = off
  flowRMin: number; // decayed flow / reserve, -9 = off
  maxPositions: number;
  reentryCooldown: number;
  // sizing: seed, then equity-fraction tiers latched on peak mark multiple
  seedFrac: number;
  seedFloor: number; // SOL
  tierMarks: number[]; // peak mark multiples that unlock tiers
  tierFracs: number[]; // cost target as equity fraction per tier
  capUse: number;
  buyEvery: number;
  addMaxMult: number; // add only while price <= avgCostPrice * this
  addFlowMin: number;
  addDipMax: number; // add only while price >= peakPrice * this
  cashReserveFrac: number;
  // banks and skim
  bankMarks: number[]; // mark multiples at which to bank
  bankFrac: number;
  skimPct: number; // skim when mark >= cost*(1+skimPct), only above skimArmMult
  skimArmMult: number;
  skimFrac: number;
  skimEvery: number;
  // exits
  stopMult: number;
  trailArmMult: number; // trailing exit arms once peak mark >= this
  trailDrop: number; // exit if price <= peakPrice*(1-trailDrop) once armed
  rExit: number;
  flowExit: number;
  staleSlots: number;
  timeStop: number; // exit after this many slots if mark < cost*timeStopMult
  timeStopMult: number;
  // breadth filler for the 20-coin guardrail
  breadthTarget: number;
  breadthFrac: number;
  // drawdown brake: cost targets scale by brakeF1 past brakeDd1 equity
  // drawdown, by brakeF2 past brakeDd2; no new entries past entryDdStop
  brakeDd1: number;
  brakeF1: number;
  brakeDd2: number;
  brakeF2: number;
  entryDdStop: number; // 9 = off
}

// Parameter notes from the e2 tournament (values below are the
// shipped point; this block only records why each one sits there):
//
// addMaxMult 2.2: pyramid adds stop once price is over 2.2x the
// average cost price. e4 stopped adds at 1.65x; e5 keeps adds
// open longer because the board gap is a sizing gap, and late adds at 1.7x+
// average cost buy the most expensive tranches of a move that has
// already paid, and those tranches are the ones underwater when
// the trail exit fires. The tier targets still let a proven runner
// reach 300% of equity in cost, but only while adds stay cheap
// relative to what the position already paid on average.
//
// trailDrop 0.25, armed at peak mark 1.8x: e1 trailed 18% under
// peak price and the e1 neighbourhood showed trail 0.15/0.20 at
// +43.10/+35.93 sim, so 0.18 looked locally good. On the dipMax
// base, 0.25 graded better: entries now start 8-15% under peak,
// so the position needs more room before a normal second pullback
// reads as a reversal. Arming only at 1.8x peak mark keeps the
// trail from strangling seeds that have not proven anything; the
// 0.68x hard stop covers those.
//
// skim: above a 1.8x mark, sell 30% whenever the mark is 10% over
// cost, at most every 10 slots. Skim is cash recycling, not an
// exit. Banked rungs at 2x/3x/5x/8x take 30% each in e5, down
// from e4's 40%, so more of a proven runner stays in the curve
// compounding between rungs while cash still recycles; skim takes
// smaller pieces between rungs so cash comes back for the next
// seed while a stub keeps riding. Skim-heavy plateau harvesting
// lost at every rate in the first tournament, which is why skim
// only arms after the mark has already doubled-ish, never on a
// flat seed.
//
// brake: cost targets scale to 0.4x past 20% equity drawdown and
// 0.2x past 32%. The brake shrinks new risk; it does not force
// exits, because the drawdown trough in dev was a mark plunge on
// open positions, and selling into that plunge locks the loss the
// trail exit would have avoided on the rebound. An entry stop
// past 18-25% drawdown was tested: drawdown fell to 0.23-0.27 but
// PnL collapsed to about +5 SOL and only 12-13 coins round-tripped,
// breaking the 20-coin guardrail. entryDdStop therefore stays off
// (9) and the brake only sizes down.
//
// Seed 30% for e5. The server board at the e4 grade put this
// entry at rank 15 with +84.119 SOL against a rank-10 cutoff of
// +108.675 SOL (gap -24.557 SOL), while rank 1 sat at +453.101
// SOL on 6,468 fills over 176 mints and the cutoff entry used
// 1,384 fills over 58 mints. Rank 15 pays nothing, so e5 sizes
// for the cutoff, not for a safe median: the seed rises from
// 12.5% to 30% of marked equity, winner tiers unlock earlier
// (1.25/1.6/2.5/4.0x peak mark) and reach 35/90/180/300% of
// equity in cost, adds stay open to 2.2x average cost, and
// banks take 30% instead of 40% so more of a runner keeps
// compounding. The entry filter is unchanged: violent momentum
// on an 8-15% pullback, reserve 4-60 SOL. Local grades were
// used only to pick between variants; the board numbers above
// are the audit, and no local number predicts the server rank.
export const DEFAULT_PARAMS: Params = {
  rMin: 4, rMax: 60, minTrades: 25, minBuyers: 15, minBuyShare: 0.5,
  flowMin: 0.8, flowHalfLife: 250, maxAge: 3000, launchMultMin: 1,
  dipMin: 0.85, dipMax: 0.92, ret50Min: -9, ret200Min: 1.2, flowRMin: -9,
  maxPositions: 5, reentryCooldown: 400,
  seedFrac: 0.3, seedFloor: 1.0,
  tierMarks: [1.25, 1.6, 2.5, 4.0], tierFracs: [0.35, 0.9, 1.8, 3.0],
  capUse: 1.0, buyEvery: 1, addMaxMult: 2.2, addFlowMin: -1, addDipMax: 0.7,
  cashReserveFrac: 0.03,
  bankMarks: [2, 3, 5, 8], bankFrac: 0.3,
  skimPct: 0.1, skimArmMult: 1.8, skimFrac: 0.3, skimEvery: 10,
  stopMult: 0.68, trailArmMult: 1.8, trailDrop: 0.25, rExit: 1.2,
  flowExit: -8, staleSlots: 3000, timeStop: 350, timeStopMult: 1.05,
  breadthTarget: 24, breadthFrac: 0.02,
  brakeDd1: 0.2, brakeF1: 0.4, brakeDd2: 0.32, brakeF2: 0.2, entryDdStop: 9,
};

interface MintInfo {
  created: number;
  launchPrice: number;
  trades: number;
  buys: number;
  buyers: Set<string>;
  flow: number;
  flowSlot: number;
  peakPrice: number;
  lastTradeSlot: number;
  enteredSlot: number;
  lastBuySlot: number;
  lastSkimSlot: number;
  exitSlot: number;
  everHeld: boolean;
  peakMarkMult: number;
  bankedRungs: Set<number>;
  hist: { slot: number; price: number }[];
  histIdx: number;
}

const SOL = 1e9;

export function createStrategy(p: Params) {
  const info = new Map<string, MintInfo>();
  const roundTripped = new Set<string>();
  let peakEquity = 10;

  const getInfo = (mint: string, slot: number): MintInfo => {
    let m = info.get(mint);
    if (!m) {
      m = {
        created: slot, launchPrice: 0, trades: 0, buys: 0, buyers: new Set(),
        flow: 0, flowSlot: slot, peakPrice: 0, lastTradeSlot: slot,
        enteredSlot: -1, lastBuySlot: -1e9, lastSkimSlot: -1e9,
        exitSlot: -1e9, everHeld: false, peakMarkMult: 0,
        bankedRungs: new Set(), hist: [], histIdx: 0,
      };
      info.set(mint, m);
    }
    return m;
  };

  return (state: BotState, batch: Batch): OrderInput[] => {
    const slot = batch.slot;
    const orders: OrderInput[] = [];
    const tx = Number(state.txFeeLamports()) / SOL;

    const batchMints: string[] = [];
    for (const e of batch.events) {
      const m = getInfo(e.mint, slot);
      if (e.event === 'CreateEvent') {
        m.created = slot;
        const vt = Number(BigInt(e.virtual_token_reserves));
        m.launchPrice = vt > 0 ? Number(BigInt(e.virtual_quote_reserves)) / vt : 0;
        continue;
      }
      if (e.event !== 'TradeEvent') continue;
      batchMints.push(e.mint);
      const amt = Number(BigInt(e.quote_amount)) / SOL;
      m.flow = m.flow * Math.pow(0.5, (slot - m.flowSlot) / p.flowHalfLife) + (e.is_buy ? amt : -amt);
      m.flowSlot = slot;
      m.trades += 1;
      if (e.is_buy) { m.buys += 1; m.buyers.add(e.user); }
      m.lastTradeSlot = slot;
      const vt = Number(BigInt(e.virtual_token_reserves));
      const price = vt > 0 ? Number(BigInt(e.virtual_quote_reserves)) / vt : 0;
      if (price > m.peakPrice) m.peakPrice = price;
      m.hist.push({ slot, price });
      while (m.histIdx < m.hist.length && m.hist[m.histIdx]!.slot < slot - 400) m.histIdx += 1;
      if (m.histIdx > 512) { m.hist.splice(0, m.histIdx); m.histIdx = 0; }
    }
    for (const f of batch.fills) {
      if (f.side === 'sell' && f.status === 'filled' && !state.positions.has(f.mint)) {
        roundTripped.add(f.mint);
      }
    }

    const priceOf = (mint: string): number => {
      const c = state.curves.get(mint);
      if (!c || c.virtual_token_reserves === 0n) return 0;
      return Number(c.virtual_quote_reserves) / Number(c.virtual_token_reserves);
    };
    const reserveOf = (mint: string): number => {
      const c = state.curves.get(mint);
      return c ? Number(c.real_quote_reserves) / SOL : 0;
    };
    const sellQuote = (mint: string, tokens: bigint): number => {
      const c = state.curves.get(mint);
      if (!c) return 0;
      const vq = Number(c.virtual_quote_reserves) / SOL;
      const vt = Number(c.virtual_token_reserves);
      const t = Number(tokens);
      if (vt <= 0 || t <= 0) return 0;
      return ((t * vq) / (vt + t)) * 0.9875;
    };
    const maxSellTokens = (mint: string, tokens: bigint): bigint => {
      const c = state.curves.get(mint);
      if (!c) return tokens;
      const vq = Number(c.virtual_quote_reserves) / SOL;
      const vt = Number(c.virtual_token_reserves);
      const capQ = 0.92 * (Number(c.real_quote_reserves) / SOL);
      if (vq <= capQ) return tokens;
      const tMax = (capQ * vt) / (vq - capQ);
      return tMax >= Number(tokens) ? tokens : BigInt(Math.max(0, Math.floor(tMax)));
    };
    const flowNow = (m: MintInfo): number =>
      m.flow * Math.pow(0.5, (slot - m.flowSlot) / p.flowHalfLife);
    const retOver = (m: MintInfo, horizon: number, price: number): number => {
      const target = slot - horizon;
      let lo = m.histIdx, hi = m.hist.length - 1, ans = -1;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        if (m.hist[mid]!.slot <= target) { ans = mid; lo = mid + 1; } else hi = mid - 1;
      }
      if (ans < 0) return -9;
      const base = m.hist[ans]!.price;
      return base > 0 ? price / base - 1 : -9;
    };

    // Marked equity values each position at its sell quote, the
    // SOL the curve would actually pay for the full token amount
    // after the 1.25% curve fee, not at spot price times tokens.
    // Spot marking overstates a big position on a thin curve and
    // would let tier targets size off money that is not there.
    // peakEquity never resets inside a run, so drawdown is
    // measured from the best marked equity the run reached; that
    // is the same peak the 50% guardrail measures from.
    let equity = Number(state.cash) / SOL;
    for (const [mint, h] of state.positions) equity += sellQuote(mint, h.token_amount);
    if (equity > peakEquity) peakEquity = equity;
    const dd = peakEquity > 0 ? 1 - equity / peakEquity : 0;
    const brake = dd > p.brakeDd2 ? p.brakeF2 : dd > p.brakeDd1 ? p.brakeF1 : 1;

    let free = Number(state.freeCashLamports()) / SOL;
    const pendingBuy = new Map<string, number>();
    const pendingSell = new Set<string>();
    for (const pend of state.pending.values()) {
      if (pend.order.side === 'buy') {
        pendingBuy.set(pend.order.mint, (pendingBuy.get(pend.order.mint) ?? 0) + Number(BigInt(pend.order.quote_lamports)) / SOL);
      } else pendingSell.add(pend.order.mint);
    }
    const committed = new Set<string>([...state.positions.keys(), ...pendingBuy.keys()]);

    const pushSell = (mint: string, tokens: bigint): boolean => {
      if (tokens <= 0n || orders.length >= 16) return false;
      const t = maxSellTokens(mint, tokens);
      if (t <= 0n) return false;
      orders.push({ side: 'sell', mint, token_amount: t, max_slippage_bps: 10_000 });
      pendingSell.add(mint);
      return true;
    };
    const pushBuy = (mint: string, solAmt: number): boolean => {
      if (orders.length >= 16) return false;
      const cap = Number(state.maxBuyLamports(mint)) / SOL;
      const amt = Math.min(solAmt, cap * p.capUse, free - tx);
      if (amt < 0.011) return false;
      orders.push({ side: 'buy', mint, quote_lamports: BigInt(Math.floor(amt * SOL)), max_slippage_bps: 10_000 });
      free -= amt + tx;
      const m = getInfo(mint, slot);
      m.lastBuySlot = slot;
      if (!committed.has(mint)) {
        m.enteredSlot = slot;
        m.peakMarkMult = 0;
        m.bankedRungs.clear();
      }
      m.everHeld = true;
      committed.add(mint);
      return true;
    };

    // --- held positions: exits, banks, skim, pyramid adds
    // Order inside this loop is deliberate. Exits run first so a
    // position that hit its stop never also banks or adds in the
    // same batch. Banks run before skim so a rung crossing takes
    // the larger 40% piece instead of a 30% skim in the same slot.
    // Adds run last and read the cash left after any sell queued
    // above, so a banked rung can fund its own next tranche.
    // peakMarkMult only ratchets up: tier unlocks and the trail
    // arm latch on the best mark seen, not the current one, so a
    // pullback does not un-prove a runner that already doubled.
    // The flow exit needs both decayed flow under -8 and price
    // under 85% of peak; flow alone dips on every quiet batch and
    // would shake out positions that are merely pausing.
    for (const [mint, h] of state.positions) {
      const m = getInfo(mint, slot);
      const c = state.curves.get(mint);
      if (!c || c.complete) continue;
      const price = priceOf(mint);
      const cost = Number(h.cost_lamports) / SOL;
      const mark = sellQuote(mint, h.token_amount);
      const markMult = cost > 0 ? mark / cost : 0;
      if (markMult > m.peakMarkMult) m.peakMarkMult = markMult;
      const avgPrice = h.token_amount > 0n ? (cost * SOL) / Number(h.token_amount) : 0;
      const r = reserveOf(mint);
      const fl = flowNow(m);

      const exit =
        mark <= cost * p.stopMult ||
        (m.peakMarkMult >= p.trailArmMult && m.peakPrice > 0 && price <= m.peakPrice * (1 - p.trailDrop)) ||
        r < p.rExit ||
        (fl < p.flowExit && price < m.peakPrice * 0.85) ||
        slot - m.lastTradeSlot > p.staleSlots ||
        (p.timeStop > 0 && m.enteredSlot > 0 && slot - m.enteredSlot > p.timeStop && mark < cost * p.timeStopMult);
      if (exit) {
        if (!pendingSell.has(mint) && pushSell(mint, h.token_amount)) {
          m.exitSlot = slot;
          m.enteredSlot = -1;
        }
        continue;
      }

      // banks at mark rungs, then plateau skim
      if (!pendingSell.has(mint)) {
        let banked = false;
        for (let i = 0; i < p.bankMarks.length; i++) {
          if (markMult >= p.bankMarks[i]! && !m.bankedRungs.has(i)) {
            const t = BigInt(Math.floor(Number(h.token_amount) * p.bankFrac));
            if (t > 0n && pushSell(mint, t)) {
              m.bankedRungs.add(i);
              m.lastSkimSlot = slot;
              banked = true;
            }
            break;
          }
        }
        if (!banked && markMult >= p.skimArmMult && mark >= cost * (1 + p.skimPct) &&
            slot - m.lastSkimSlot >= p.skimEvery) {
          const t = BigInt(Math.floor(Number(h.token_amount) * p.skimFrac));
          if (t > 0n && sellQuote(mint, t) > 0.02 && pushSell(mint, t)) m.lastSkimSlot = slot;
        }
      }

      // pyramid add toward the tier target unlocked by peak mark
      let targetFrac = p.seedFrac;
      for (let i = 0; i < p.tierMarks.length; i++) {
        if (m.peakMarkMult >= p.tierMarks[i]!) targetFrac = p.tierFracs[i]!;
      }
      const target = Math.max(p.seedFloor, targetFrac * brake * equity);
      const pend = pendingBuy.get(mint) ?? 0;
      if (
        cost + pend < target &&
        slot - m.lastBuySlot >= p.buyEvery &&
        fl >= p.addFlowMin &&
        (avgPrice === 0 || price <= avgPrice * p.addMaxMult) &&
        (m.peakPrice === 0 || price >= m.peakPrice * p.addDipMax) &&
        free > equity * p.cashReserveFrac
      ) {
        pushBuy(mint, target - cost - pend);
      }
    }

    // --- entries from this batch, strongest flow first
    // Candidates come only from mints that traded in this batch.
    // A coin that qualified three batches ago and went quiet is
    // stale: the pullback band and the 200-slot return were true
    // then, and re-checking them now would still pass on old
    // history while the live flow that justified entry is gone.
    // Score is decayed flow times sqrt(reserve): flow ranks demand,
    // reserve ranks how much size the 1%-of-reserve buy cap lets
    // through per batch. A violent coin on a 4 SOL reserve can
    // only take 0.04 SOL a batch, so it cannot reach seed target
    // before the move ends; sqrt keeps reserve as a tiebreak
    // without letting a big sleepy reserve outrank live flow.
    // Breadth-lane candidates score -1 and sort last. They exist
    // to reach 24 round-tripped coins against the 20-coin
    // guardrail, seeded at 2% of equity, and they never take a
    // slot a real momentum candidate wanted in the same batch.
    // Re-entry waits 400 slots after an exit on the same mint:
    // a coin that just stopped us out and bounces is the same
    // knife with a new print, and the cooldown forces the next
    // entry to be a fresh setup, not a revenge trade.
    const seen = new Set<string>();
    const candidates: { mint: string; score: number }[] = [];
    for (const mint of batchMints) {
      if (seen.has(mint) || committed.has(mint)) continue;
      seen.add(mint);
      const m = info.get(mint)!;
      const c = state.curves.get(mint);
      if (!c || c.complete) continue;
      const r = reserveOf(mint);
      const price = priceOf(mint);
      const fl = flowNow(m);
      const ok =
        r >= p.rMin && r <= p.rMax &&
        m.trades >= p.minTrades &&
        m.buyers.size >= p.minBuyers &&
        m.trades > 0 && m.buys / m.trades >= p.minBuyShare &&
        fl >= p.flowMin &&
        (p.maxAge === 0 || slot - m.created <= p.maxAge) &&
        (m.launchPrice === 0 || price >= m.launchPrice * p.launchMultMin) &&
        (m.peakPrice === 0 || (price <= m.peakPrice * p.dipMax && price >= m.peakPrice * p.dipMin)) &&
        (p.ret50Min <= -9 || retOver(m, 50, price) >= p.ret50Min) &&
        (p.ret200Min <= -9 || retOver(m, 200, price) >= p.ret200Min) &&
        (p.flowRMin <= -9 || (r > 0 && fl / r >= p.flowRMin)) &&
        slot - m.exitSlot > p.reentryCooldown;
      if (ok) candidates.push({ mint, score: fl * Math.sqrt(r) });
      else if (roundTripped.size + committed.size < p.breadthTarget && !m.everHeld &&
               r >= 4 && r <= 60 && m.trades >= 25 && m.buyers.size >= 15 &&
               fl >= 0.8 && slot - m.created <= 3000) {
        candidates.push({ mint, score: -1 });
      }
    }
    candidates.sort((a, b) => b.score - a.score);
    for (const cand of candidates) {
      if (dd > p.entryDdStop) break;
      if (committed.size >= p.maxPositions) break;
      if (free <= equity * p.cashReserveFrac) break;
      const want = cand.score < 0
        ? Math.max(0.05, p.breadthFrac * equity)
        : Math.max(p.seedFloor, p.seedFrac * brake * equity);
      pushBuy(cand.mint, want);
    }

    return orders;
  };
}
