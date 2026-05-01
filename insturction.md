# PaisaWin 🎮💰

A mobile-first real-money gaming platform built as a Progressive Web App (PWA). Users can play games, place bets, win or lose with animated result popups, and manage their wallet — all without downloading from any app store.

---

## 🚀 Features Overview

### 🔐 Authentication
- Mobile number (10-digit) based registration
- Referral tracking via `?ref=` URL parameter
- Global auth guard — unregistered users are redirected to `/register`
- Session & balance managed via React Context (`user-context.tsx`)

### 📲 PWA — Install on Android
- Custom "Add to Home Screen" popup shown on first visit
- Fully configured `manifest.json` + Service Worker
- Runs fullscreen like a native app — no App Store needed
- Supports haptics and offline caching

> **Note:** Android browsers prompt the user to install. The app cannot force-install itself — this is a browser security restriction. The custom popup guides the user to tap "Install."

---

## 🎮 Games

### 🎲 Ludo Dice (`/games/ludo-dice`)
- User picks 1–3 numbers from a grid
- Payout logic:
  - 1 number selected → **6x**
  - 2 numbers selected → **3x**
  - 3 numbers selected → **2x**
- True 3D CSS cube animation on roll
- Win/Loss popup shows: result, winning number, user's pick, balance change

### ✈️ Aviator (`/games/aviator`)
- Dual-panel betting (two bets per flight)
- Canvas-based live graph draws flight path
- User must "Cash Out" before the plane crashes
- Top bar history strip — crash points color-coded by multiplier height

### 🎨 Color Prediction (`/games/color-prediction`)
- Timer modes: 30s / 1m / 3m rounds
- Bet on: Green, Violet, Red — or exact number balls (0–9)
- Live countdown timer with WinGo-style tabbed UI

---

## 💳 Wallet

### Deposit (`/wallet/deposit`)
- Payment options: UPI-QR, Innate UPI, UPI-QR PAY, Paytm
- Live QR code generated for exact deposit amount via `qrcode` library
- Fetches admin UPI config dynamically from `/api/scanner`

### Withdraw (`/wallet/withdraw`)
- Withdraw to Bank Account or UPI ID
- Minimum withdrawal: ₹100
- Deducts immediately from wallet context
- Logged as `-₹` transaction in profile history

---

## 👤 Profile (`/profile`)

- Avatar, mobile number, lifetime stats
- Stats: Total Games Played, Total Wins, Win Rate %
- Quick links: Deposit / Withdraw
- Transaction ledger — color coded:
  - 🟢 Green = money in (wins, deposits)
  - 🔴 Red/Orange = money out (losses, withdrawals)

---

## 🔧 Backend & Admin

| Route | Method | Purpose |
|---|---|---|
| `/api/admin/auth` | POST | Verify admin credentials via Supabase |
| `/api/scanner` | GET | Fetch active UPI ID + Base QR from DB |
| `/api/scanner` | POST | Update global receiving UPI ID |

- Admin credentials stored in `admin_credentials` table (Supabase)
- UPI config stored in `scanner_config` table

---

## 🎨 Design System

- **Theme:** Ember Arcade — dark maroon/charcoal backgrounds
- **Accents:** Vibrant saffron gold + neon highlights
- **Style:** Mobile-first, game-room aesthetic

---

## 🗺️ Roadmap

- [ ] Migrate `localStorage` auth → Supabase Auth (JWT)
- [ ] HTTPS on Vercel custom domain (required for PWA Service Worker on iOS + Android)
- [ ] Add more game types
- [ ] Admin dashboard analytics

---

## 🛠️ Tech Stack

- **Frontend:** React, React Context API
- **Backend:** Next.js API Routes
- **Database:** Supabase (PostgreSQL)
- **PWA:** Web App Manifest + Service Worker
- **Payments:** UPI QR via `qrcode` library
- **Deployment:** Vercel

---

> Built for Indian mobile users. All amounts in ₹ INR.