# Graph Report - gamb  (2026-05-01)

## Corpus Check
- 170 files · ~395,445 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 429 nodes · 331 edges · 16 communities detected
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 18 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Community 0|Community 0]]
- [[_COMMUNITY_Community 1|Community 1]]
- [[_COMMUNITY_Community 2|Community 2]]
- [[_COMMUNITY_Community 3|Community 3]]
- [[_COMMUNITY_Community 4|Community 4]]
- [[_COMMUNITY_Community 5|Community 5]]
- [[_COMMUNITY_Community 7|Community 7]]
- [[_COMMUNITY_Community 8|Community 8]]
- [[_COMMUNITY_Community 9|Community 9]]
- [[_COMMUNITY_Community 16|Community 16]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 23|Community 23]]
- [[_COMMUNITY_Community 38|Community 38]]
- [[_COMMUNITY_Community 49|Community 49]]
- [[_COMMUNITY_Community 140|Community 140]]
- [[_COMMUNITY_Community 141|Community 141]]

## God Nodes (most connected - your core abstractions)
1. `POST()` - 21 edges
2. `GET()` - 15 edges
3. `GameEngine` - 8 edges
4. `LGPayService` - 6 edges
5. `event()` - 5 edges
6. `getMultiplier()` - 4 edges
7. `reducer()` - 4 edges
8. `dispatch()` - 4 edges
9. `toast()` - 4 edges
10. `connectDB()` - 4 edges

## Surprising Connections (you probably didn't know these)
- `middleware()` --calls--> `GET()`  [INFERRED]
  middleware.ts → app\api\withdrawals\route.ts
- `POST()` --calls--> `comparePassword()`  [INFERRED]
  app\api\withdrawals\route.ts → lib\auth.ts
- `POST()` --calls--> `createSession()`  [INFERRED]
  app\api\withdrawals\route.ts → lib\auth.ts
- `POST()` --calls--> `DELETE()`  [INFERRED]
  app\api\withdrawals\route.ts → app\api\admin\login\route.ts
- `GET()` --calls--> `handlePayment()`  [INFERRED]
  app\api\withdrawals\route.ts → components\PayButton.tsx

## Communities

### Community 0 - "Community 0"
Cohesion: 0.06
Nodes (14): comparePassword(), createSession(), verifySession(), LGPayService, middleware(), connectDB(), handlePayment(), DELETE() (+6 more)

### Community 1 - "Community 1"
Cohesion: 0.18
Nodes (4): DepositContent(), WalletBadge(), useUser(), useWallet()

### Community 2 - "Community 2"
Cohesion: 0.22
Nodes (2): SidebarMenuButton(), useSidebar()

### Community 3 - "Community 3"
Cohesion: 0.31
Nodes (5): badge(), fetchAll(), fmtDate(), handleWithdrawal(), td()

### Community 4 - "Community 4"
Cohesion: 0.28
Nodes (4): generatePeriodId(), getColorForNumber(), NumberBall(), switchMode()

### Community 5 - "Community 5"
Cohesion: 0.28
Nodes (1): GameEngine

### Community 7 - "Community 7"
Cohesion: 0.57
Nodes (6): addToRemoveQueue(), dispatch(), genId(), reducer(), toast(), useToast()

### Community 8 - "Community 8"
Cohesion: 0.39
Nodes (5): event(), gameBet(), gameLoss(), gameWin(), userWithdrawal()

### Community 9 - "Community 9"
Cohesion: 0.48
Nodes (5): getMultiplier(), handleCashout(), handleReset(), handleStart(), handleTileClick()

### Community 16 - "Community 16"
Cohesion: 0.47
Nodes (3): buildPath(), getPeg(), handleDrop()

### Community 18 - "Community 18"
Cohesion: 0.5
Nodes (2): CarouselNext(), useCarousel()

### Community 23 - "Community 23"
Cohesion: 0.5
Nodes (1): handleLogin()

### Community 38 - "Community 38"
Cohesion: 1.0
Nodes (2): copyToClipboard(), handleShare()

### Community 49 - "Community 49"
Cohesion: 0.67
Nodes (1): useIsMobile()

### Community 140 - "Community 140"
Cohesion: 1.0
Nodes (1): Google Tag (G-78887WC6FW)

### Community 141 - "Community 141"
Cohesion: 1.0
Nodes (1): PaisaWin Workflow

## Knowledge Gaps
- **2 isolated node(s):** `Google Tag (G-78887WC6FW)`, `PaisaWin Workflow`
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Community 2`** (10 nodes): `sidebar.tsx`, `cn()`, `handleKeyDown()`, `SidebarFooter()`, `SidebarHeader()`, `SidebarMenu()`, `SidebarMenuButton()`, `SidebarMenuItem()`, `SidebarSeparator()`, `useSidebar()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 5`** (9 nodes): `GameEngine`, `.checkProfitLimit()`, `.generateAviatorCrashPoint()`, `.generateColorPredictionResult()`, `.generateLudoDiceRoll()`, `.generatePlinkoMultiplier()`, `.getColorPredictionPayout()`, `.processOutcome()`, `game-engine.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 18`** (5 nodes): `Carousel()`, `CarouselNext()`, `cn()`, `useCarousel()`, `carousel.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 23`** (4 nodes): `page.tsx`, `page.tsx`, `check()`, `handleLogin()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 38`** (3 nodes): `referral-section.tsx`, `copyToClipboard()`, `handleShare()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 49`** (3 nodes): `use-mobile.tsx`, `use-mobile.ts`, `useIsMobile()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 140`** (1 nodes): `Google Tag (G-78887WC6FW)`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Community 141`** (1 nodes): `PaisaWin Workflow`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Are the 9 inferred relationships involving `POST()` (e.g. with `connectDB()` and `comparePassword()`) actually correct?**
  _`POST()` has 9 INFERRED edges - model-reasoned connections that need verification._
- **Are the 5 inferred relationships involving `GET()` (e.g. with `middleware()` and `connectDB()`) actually correct?**
  _`GET()` has 5 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Google Tag (G-78887WC6FW)`, `PaisaWin Workflow` to the rest of the system?**
  _2 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.06 - nodes in this community are weakly interconnected._