# ✈️ Aviator Game — Complete Developer Workflow Guide

> A full technical + game-design reference for building or integrating an Aviator-style multiplier betting game.

---

## 📌 Table of Contents

1. [Game Overview](#1-game-overview)
2. [Core Game Loop](#2-core-game-loop)
3. [Round Lifecycle (State Machine)](#3-round-lifecycle-state-machine)
4. [Multiplier Engine](#4-multiplier-engine)
5. [Provably Fair RNG](#5-provably-fair-rng)
6. [Bet & Cashout System](#6-bet--cashout-system)
7. [Auto Cashout Feature](#7-auto-cashout-feature)
8. [Frontend UI Flow](#8-frontend-ui-flow)
9. [Backend API Endpoints](#9-backend-api-endpoints)
10. [WebSocket Events](#10-websocket-events)
11. [Database Schema](#11-database-schema)
12. [House Edge & Payout Logic](#12-house-edge--payout-logic)
13. [Social Feed & Live Players](#13-social-feed--live-players)
14. [Bet History & Stats](#14-bet-history--stats)
15. [Risk Controls & Responsible Gaming](#15-risk-controls--responsible-gaming)
16. [Common Bugs & Edge Cases](#16-common-bugs--edge-cases)

---

## 1. Game Overview

Aviator is a **real-time multiplier betting game** where:
- A plane takes off and a multiplier rises from `1.00x`
- Players must **cash out before the plane crashes**
- If the plane crashes before cashout → **bet is lost**
- Crash point is determined by a **provably fair RNG** before the round starts

### Key Characteristics
| Property | Value |
|---|---|
| Min Multiplier | 1.00x |
| Typical Max | Can go 1000x+ (rare) |
| Round Duration | ~3–30 seconds |
| Betting Window | During "waiting" phase only |
| Players per Round | Unlimited (social/shared) |

---

## 2. Core Game Loop

```
┌─────────────────────────────────────────────────────┐
│                   GAME LOOP                         │
│                                                     │
│  [WAITING] ──► [BETTING OPEN] ──► [FLYING] ──► [CRASHED]
│      ▲                                    │         │
│      └────────────── New Round ◄──────────┘         │
└─────────────────────────────────────────────────────┘
```

### Phase Breakdown

| Phase | Duration | Player Actions |
|---|---|---|
| **WAITING** | 2–5 sec | View last result, prepare |
| **BETTING OPEN** | 5–10 sec | Place bets, set auto-cashout |
| **FLYING** | Variable | Cash out anytime |
| **CRASHED** | 1–2 sec | See result, settle bets |

---

## 3. Round Lifecycle (State Machine)

```
IDLE
 │
 ▼
WAITING (countdown timer shown)
 │
 ▼
BETTING_OPEN (bets accepted, timer counts down)
 │
 ▼
FLYING (multiplier ticking up, cashouts accepted)
 │
 ├── player cashout ──► PAID (partial resolution)
 │
 ▼
CRASHED (crash multiplier reached)
 │
 ├── settle all uncashed bets → LOST
 ├── emit crash event to all clients
 │
 ▼
NEW ROUND INIT (generate next crash point)
 │
 ▼
WAITING ...
```

---

## 4. Multiplier Engine

### Growth Formula

The multiplier grows exponentially, not linearly:

```js
// Called every frame (e.g. every 100ms)
function getCurrentMultiplier(startTime) {
  const elapsed = (Date.now() - startTime) / 1000; // seconds
  const multiplier = Math.pow(Math.E, 0.06 * elapsed);
  return parseFloat(multiplier.toFixed(2));
}
```

### Tick Rate
- Recommended: **every 100ms** (10 ticks/second)
- Frontend smooths between ticks using `requestAnimationFrame`
- Backend is the **source of truth** — frontend only renders

### Speed Feel
```
1.00x → 2.00x  ≈ 11.5 seconds
2.00x → 5.00x  ≈ 13.5 seconds
5.00x → 10.0x  ≈  9.5 seconds
```

---

## 5. Provably Fair RNG

This is the **most critical** part — builds player trust.

### How It Works

```
Server Seed (secret, hashed)  +  Client Seed (public)
          │                              │
          └──────────── HMAC-SHA256 ─────┘
                              │
                        Crash Multiplier
```

### Step-by-Step

```js
const crypto = require('crypto');

function generateCrashPoint(serverSeed, clientSeed, nonce) {
  const hmac = crypto.createHmac('sha256', serverSeed);
  hmac.update(`${clientSeed}-${nonce}`);
  const hash = hmac.digest('hex');

  // Take first 8 chars, convert to number
  const h = parseInt(hash.slice(0, 8), 16);
  const e = Math.pow(2, 32); // 4294967296

  // House edge: 1% (multiply by 0.99)
  const crashPoint = Math.max(1, (100 * e - h) / (e - h) * 0.99) / 100;

  return parseFloat(crashPoint.toFixed(2));
}
```

### Verification Flow
1. Before round → publish **hash of server seed**
2. After round → reveal **server seed**
3. Player can independently verify: `HMAC(serverSeed, clientSeed) → crash`

---

## 6. Bet & Cashout System

### Placing a Bet

```
Player Action:  POST /api/bet
  Body: { roundId, amount, autoCashout?: 2.5 }

Validations:
  ✅ Round is in BETTING_OPEN phase
  ✅ Player has sufficient balance
  ✅ Amount ≥ MIN_BET (e.g. ₹10)
  ✅ Amount ≤ MAX_BET (e.g. ₹10,000)
  ✅ Player hasn't already bet this round

Response:
  { betId, roundId, amount, status: "placed" }
```

### Cashing Out

```
Player Action:  POST /api/cashout
  Body: { betId, roundId }

Validations:
  ✅ Round is in FLYING phase
  ✅ Bet exists and belongs to player
  ✅ Bet not already cashed out
  ✅ Crash hasn't happened yet (race condition check!)

Payout Calculation:
  payout = betAmount × currentMultiplier

Response:
  { betId, multiplier: 2.34, payout: 234.00, status: "won" }
```

### Race Condition Handling (Critical!)

```js
// Use Redis atomic operations or DB transactions
// to prevent cashout after crash

async function processCashout(betId, roundId, userId) {
  return await db.transaction(async (trx) => {
    const round = await trx('rounds').where({ id: roundId }).forUpdate().first();
    
    if (round.status !== 'FLYING') {
      throw new Error('Round already ended');
    }
    
    const multiplier = getCurrentMultiplier(round.startTime);
    const bet = await trx('bets').where({ id: betId, userId }).forUpdate().first();
    
    if (bet.status !== 'active') throw new Error('Bet already settled');
    
    const payout = bet.amount * multiplier;
    
    await trx('bets').where({ id: betId }).update({ 
      status: 'won', 
      cashoutMultiplier: multiplier,
      payout 
    });
    
    await trx('wallets').where({ userId }).increment('balance', payout);
    
    return { multiplier, payout };
  });
}
```

---

## 7. Auto Cashout Feature

```js
// Server-side: check on every multiplier tick
function checkAutoCashouts(currentMultiplier, activeBets) {
  activeBets.forEach(bet => {
    if (bet.autoCashout && currentMultiplier >= bet.autoCashout) {
      processCashout(bet.id, bet.roundId, bet.userId);
      // Emit to player's socket
      io.to(bet.userId).emit('auto_cashout', {
        multiplier: bet.autoCashout,
        payout: bet.amount * bet.autoCashout
      });
    }
  });
}
```

---

## 8. Frontend UI Flow

### Screen States

```
┌─────────────────────────────────┐
│  WAITING STATE                  │
│  • Countdown timer              │
│  • Bet input enabled            │
│  • "Place Bet" button active    │
│  • Previous crash shown         │
└─────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────┐
│  FLYING STATE                   │
│  • Plane animating upward       │
│  • Multiplier ticking: 1.00x ↑  │
│  • "Cash Out" button pulsing    │
│  • Bet input DISABLED           │
│  • Live player cashouts shown   │
└─────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────┐
│  CRASHED STATE                  │
│  • Plane explodes animation     │
│  • "FLEW AWAY @ 3.24x" shown    │
│  • Won/Lost overlay on card     │
│  • History bar updates          │
│  • Auto-resets in 2 sec         │
└─────────────────────────────────┘
```

### Multiplier Display Animation

```js
// Smooth rendering using requestAnimationFrame
let displayMultiplier = 1.00;
let targetMultiplier = 1.00;

function animateMultiplier() {
  displayMultiplier += (targetMultiplier - displayMultiplier) * 0.3;
  document.getElementById('multiplier').textContent = 
    displayMultiplier.toFixed(2) + 'x';
  requestAnimationFrame(animateMultiplier);
}

// Update target from WebSocket
socket.on('tick', ({ multiplier }) => {
  targetMultiplier = multiplier;
});
```

### Color Coding (Multiplier)
| Range | Color |
|---|---|
| 1.00x – 1.99x | 🟠 Orange |
| 2.00x – 4.99x | 🟢 Green |
| 5.00x – 9.99x | 🔵 Blue |
| 10.00x+ | 🟣 Purple / Gold |

---

## 9. Backend API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/rounds/current` | Current round state + multiplier |
| `POST` | `/api/bet` | Place a bet |
| `POST` | `/api/cashout` | Cash out active bet |
| `GET` | `/api/rounds/history` | Last N crash points |
| `GET` | `/api/bets/me` | Player's bet history |
| `GET` | `/api/leaderboard` | Top winners today |
| `GET` | `/api/round/:id/verify` | Provably fair verification |

---

## 10. WebSocket Events

### Server → Client (Emit)

| Event | Payload | When |
|---|---|---|
| `round:waiting` | `{ roundId, countdown }` | New round starting |
| `round:betting_open` | `{ roundId, timeLeft }` | Betting window open |
| `round:start` | `{ roundId, startTime }` | Plane takes off |
| `round:tick` | `{ multiplier, elapsed }` | Every 100ms during flight |
| `round:crash` | `{ crashPoint, roundId }` | Plane crashed |
| `player:cashout` | `{ username, multiplier, payout }` | Public cashout event |
| `bet:result` | `{ status, payout, multiplier }` | Personal result |

### Client → Server (Listen)

| Event | Payload | Action |
|---|---|---|
| `bet:place` | `{ amount, autoCashout }` | Place bet via socket |
| `bet:cashout` | `{ betId }` | Cash out via socket |

---

## 11. Database Schema

```sql
-- Rounds
CREATE TABLE rounds (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  status      ENUM('waiting','betting','flying','crashed') NOT NULL,
  crash_point DECIMAL(10,2),
  server_seed VARCHAR(64),
  server_seed_hash VARCHAR(64),  -- published BEFORE round
  client_seed VARCHAR(64),
  nonce       INTEGER,
  started_at  TIMESTAMP,
  crashed_at  TIMESTAMP,
  created_at  TIMESTAMP DEFAULT NOW()
);

-- Bets
CREATE TABLE bets (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  round_id          UUID REFERENCES rounds(id),
  user_id           UUID REFERENCES users(id),
  amount            DECIMAL(12,2) NOT NULL,
  auto_cashout      DECIMAL(10,2),          -- NULL = manual
  cashout_multiplier DECIMAL(10,2),         -- NULL = lost
  payout            DECIMAL(12,2) DEFAULT 0,
  status            ENUM('active','won','lost') DEFAULT 'active',
  placed_at         TIMESTAMP DEFAULT NOW(),
  cashed_at         TIMESTAMP
);

-- Users / Wallet
CREATE TABLE wallets (
  user_id   UUID PRIMARY KEY REFERENCES users(id),
  balance   DECIMAL(12,2) DEFAULT 0,
  updated_at TIMESTAMP DEFAULT NOW()
);
```

---

## 12. House Edge & Payout Logic

### Expected Return Formula

```
E[return] = Σ (probability of crash at X) × (payout at X)
```

With **1% house edge**:
- Theoretical RTP = **99%**
- Every ₹100 wagered → ₹99 returned on average over time

### Crash Distribution

```js
// Higher multipliers are exponentially rarer
// P(crash ≥ X) = 1 / X  (simplified, with house edge adjustment)

P(crash ≥ 1x)   = 100%
P(crash ≥ 2x)   ≈ 50%
P(crash ≥ 5x)   ≈ 20%
P(crash ≥ 10x)  ≈ 10%
P(crash ≥ 100x) ≈  1%
```

---

## 13. Social Feed & Live Players

```
Live Feed Format:
┌──────────────────────────────────────┐
│  👤 Rahul      cashed out @ 2.34x   │
│  💰 ₹234.00 won                      │
├──────────────────────────────────────┤
│  👤 Priya      cashed out @ 1.50x   │
│  💰 ₹75.00 won                       │
├──────────────────────────────────────┤
│  👤 Ankit      💥 Lost @ 3.10x crash │
└──────────────────────────────────────┘
```

- Show **last 10–20** cashout events
- Auto-scroll, newest on top
- Anonymize usernames partially: `Ra***ul`
- Highlight **big wins** (5x+) with gold accent

---

## 14. Bet History & Stats

### Per Player
- Total bets placed
- Total wagered / total won
- Biggest win multiplier
- Win rate (% rounds cashed out profitably)
- Net P&L

### Per Round History Bar
```
[1.23x] [5.67x] [2.10x] [1.05x] [14.3x] [3.22x]
  🟠       🟢       🟢       🟠       🟣       🟢
```
- Show last 10 rounds
- Color coded by multiplier range
- Click to verify (provably fair link)

---

## 15. Risk Controls & Responsible Gaming

```
Server-side Limits:
  ✅ MAX_BET_PER_ROUND     = ₹10,000
  ✅ MAX_DAILY_LOSS        = ₹50,000
  ✅ MAX_CONCURRENT_BETS   = 2 per player
  ✅ COOLDOWN_AFTER_LOSS   = optional (5 sec)

Player Controls:
  ✅ Session loss limit (self-set)
  ✅ Daily deposit limit
  ✅ Self-exclusion / cool-off
  ✅ Reality check popups (every 30 min)

Anti-Fraud:
  ✅ Rate limiting on bet/cashout APIs
  ✅ IP-based suspicious pattern detection
  ✅ Bot detection (timing analysis)
```

---

## 16. Common Bugs & Edge Cases

| Bug | Cause | Fix |
|---|---|---|
| Player cashes out after crash | Race condition | Use DB-level row lock + status check |
| Multiplier jumps on reconnect | State sync issue | Send current state on socket reconnect |
| Double bet placed | Network retry | Idempotency key per round per user |
| Auto cashout missed | Server lag | Check every tick, not just at exact value |
| Balance not updated | Async transaction fail | Use DB transactions, retry on failure |
| Wrong crash point shown | Frontend/backend mismatch | Backend is source of truth, never trust client |

---

## ✅ Build Checklist

```
Core
 □ RNG crash point generation (provably fair)
 □ Round state machine (server-side)
 □ Bet placement with validation
 □ Cashout with race condition protection
 □ Auto cashout
 □ Wallet credit/debit with transactions

Real-time
 □ WebSocket server (Socket.io / uWebSockets)
 □ Multiplier tick broadcast (100ms)
 □ Social feed events
 □ Reconnection handling

Frontend
 □ Plane animation (canvas or CSS)
 □ Multiplier display (smooth RAF interpolation)
 □ Betting UI (disabled during flight)
 □ History bar
 □ Win/Loss overlays

Trust & Security
 □ Provably fair verification page
 □ Seed reveal after each round
 □ HMAC verification tool for players
 □ Anti-fraud rate limits
```

---

> **⚠️ Legal Note:** Aviator is a gambling product. Ensure compliance with local gaming laws, obtain appropriate licenses, and implement responsible gambling features before going live.

---

