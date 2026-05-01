# PaisaWin Platform - Complete Workflow & Architecture

This document provides a comprehensive overview of the PaisaWin gaming platform's architecture, user journey, and feature implementations.

## 1. Authentication & Security (Onboarding Workflow)
*   **Mandatory Registration Wall:** Users attempting to access the platform are intercepted by a global `AuthGuard` or middleware. If they are not registered, they are forced to the `/register` page.
*   **Mobile-First Auth:** The primary identifier for users is their **10-digit mobile number**.
*   **Referral Tracking:** The registration page actively listens for `?ref=` parameters in the URL to attribute sign-ups to specific affiliates/referrers.
*   **State Management:** User sessions, balances, and preferences are securely managed globally via React Context (`user-context.tsx`).

## 2. PWA (Progressive Web App) Implementation
*   **App Install Prompt:** Upon visiting the site, users see a custom "Add to Home Screen" popup.
*   **Manifest & Service Worker:** The app is fully configured as a standalone PWA, providing a native app-like experience (full screen, haptics, offline caching) without needing an App Store.

## 3. The Wallet System (Deposits & Withdrawals)
*   **Deposit Flow (`/wallet/deposit`):** 
    *   Features a premium gold balance card.
    *   **Dynamic Payment Methods:** Users can select between UPI-QR, Innate UPI, UPI-QR PAY, and Paytm.
    *   **Backend Integration:** Connects to `/api/scanner` to fetch the admin's live UPI configuration. It can dynamically generate live QR codes for the exact requested deposit amount using `qrcode`.
*   **Withdrawal Flow (`/wallet/withdraw`):**
    *   Users can switch between withdrawing to a **Bank Account** or a **UPI ID**.
    *   Strict logic enforces minimum withdrawal amounts (e.g., ₹100).
    *   Withdrawals deduct immediately from the React `wallet-context` and log as a `-₹` transaction in the profile history.

## 4. Game Suites (Core Mechanics)
The platform features an "Ember Arcade" design aesthetic—dark maroon/charcoal backgrounds with vibrant saffron gold and neon accents.

### A. Ludo Dice (`/games/ludo-dice`)
*   **Betting:** Users select 1 to 3 numbers from a grid. Payouts scale dynamically (1 number = 6x, 2 numbers = 3x, 3 numbers = 2x).
*   **3D Animation:** Features a true 3D CSS cube animation. When "Roll Dice" is clicked, it rapidly spins on the X and Y axes before snapping seamlessly to the winning face.
*   **Resolution:** Triggers a global center-screen `GameResultPopup` to explicitly display the result (Win or Loss), the winning number, the user's selection, and balance changes.

### B. Aviator (`/games/aviator`)
*   **Dual-Panel Betting:** Industry-standard UI allowing users to place two distinct bets on the same flight.
*   **Live Mechanics:** A canvas-based graph draws the flight path. Users must click "Cash Out" before the plane flies away.
*   **History Strip:** A top bar continuously logs previous multiplier crash points, color-coded by height (e.g., blue for low, pink for high).

### C. Color Prediction (`/games/color-prediction`)
*   **Timer Modes:** Users can select between fast-paced (30s) or slower (1m, 3m) betting rounds.
*   **Selections:** Users bet on colors (Green, Violet, Red) or exact number balls (0-9).
*   **WinGo Aesthetic:** Uses a sleek tabbed interface and live countdown timers.

## 5. Profile & Analytics (`/profile`)
*   **Dashboard (`ProfileDashboard`):** Displays a personalized avatar, the user's mobile number, and lifetime stats (Total Games Played, Total Wins, Win Rate %).
*   **Quick Actions:** Integrates direct "Deposit" and "Withdraw" shortcuts.
*   **Transaction Ledger:** A chronological feed of all bets, wins, deposits, and withdrawals, heavily color-coded (Green for inflow, Red/Orange for outflow).

## 6. Backend API & Admin Routes
*   **Admin Auth (`/api/admin/auth`):** Uses Supabase to verify admin credentials (`admin_credentials` table) via password hashes before granting access to the configuration panel.
*   **Scanner Config (`/api/scanner`):** 
    *   `GET`: Retrieves the active admin UPI ID and Base QR code from the `scanner_config` table.
    *   `POST`: Allows the admin panel to securely update the global receiving UPI ID.

## Next Steps / Future Roadmap
1.  **Backend Migration:** Move client-side `localStorage` authentication fully over to Supabase Auth for production-level JWT security.
2.  **HTTPS Deployment:** Ensure Vercel custom domains are secured with SSL so the PWA Service Worker functions correctly across iOS and Android devices.
