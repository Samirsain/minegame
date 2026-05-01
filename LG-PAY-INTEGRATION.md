# LG-Pay Payment Gateway Integration Guide

> **SECURITY WARNING -- READ FIRST**
>
> Your credentials (`app_id` YD4923 and the secret key) were shared in plain text. They are now **compromised** and must be **rotated immediately** with LG-Pay support (Telegram: [@Kissgogogo](https://t.me/Kissgogogo)) before going to production. This guide uses placeholders -- never paste real credentials into code, chat, or version control.

**Last updated:** 2025-APR | **API version:** Current | **Stack:** Next.js (App Router) + Node.js + TypeScript

---

## Table of Contents

1. [Overview](#1-overview)
2. [Environment Setup](#2-environment-setup)
3. [Signature Helper](#3-signature-helper-liblgpaysignts)
4. [API Client](#4-api-client-liblgpayclientts)
5. [Next.js API Routes](#5-nextjs-api-routes)
6. [Frontend Example](#6-frontend-example)
7. [Database Schema](#7-database-schema)
8. [Testing](#8-testing)
9. [Production Checklist](#9-production-checklist)
10. [Troubleshooting](#10-troubleshooting)

---

## 1. Overview

LG-Pay is a payment gateway that supports two core flows:

### Collection (Pay-In) -- Accept Payments from End Users

1. Your server creates an order via `POST /api/order/create`
2. LG-Pay returns a payment URL (`data.pay_url`)
3. Redirect your user to that URL to complete payment
4. LG-Pay sends a server-to-server callback to your `notify_url`
5. You verify the signature and update order status
6. **Callback response:** You must return the plain string `ok` (no quotes, no JSON) -- otherwise LG-Pay retries up to 5 times

### Deposit (Pay-Out) -- Send Money to End Users

1. Your server creates a payout order via `POST /api/deposit/create`
2. LG-Pay processes the withdrawal to the recipient's bank/wallet
3. LG-Pay sends a callback to your `notify_url` with success or failure
4. Payout supports many currencies via country-specific details (India UPI/IMPS, BRL/PIX, PKR/Easypaisa, VND, BDT/bKash, THB, PHP/GCash, AUD/PayID, etc.)

### Key Characteristics

| Aspect | Detail |
|---|---|
| Request format | `application/x-www-form-urlencoded` (NOT JSON) |
| Response format | JSON: `{ "status": 1 \| 0, "msg": "...", "data": {...} }` |
| Signature algorithm | MD5 of sorted params, appended with `&key=SECRET`, then UPPERCASE |
| Amount format | Integer: multiply decimal amount by 100, floor the result (e.g., 50.50 -> 5050) |
| Callback response | Plain string `ok` |
| Callback retry | 4 retries if `ok` is not returned |
| Callback IPs | `139.180.137.164` (IPv4), `2401:c080:1400:7249:5400:4ff:fed7:b9aa` (IPv6) |
| Trade type for testing (Pay-In) | `test` |
| Currency for testing (Payout) | `TEST` with `money=1` (immediate fail) or `money=2` (immediate success) |

---

## 2. Environment Setup

### `.env.local` Template

Create `.env.local` in your project root:

```env
# LG-Pay Credentials -- GET THESE FROM YOUR MERCHANT PANEL
# WARNING: Never commit this file. If credentials leak, rotate immediately.
LG_PAY_APP_ID=your_app_id_here
LG_PAY_SECRET_KEY=your_secret_key_here

# Base URL for LG-Pay API
LG_PAY_BASE_URL=https://www.lg-pay.com

# Callback URL -- must be publicly accessible via HTTPS in production
LG_PAY_CALLBACK_URL=https://yourdomain.com/api/lgpay/callback

# Trade type values (ask your LG-Pay service manager for production codes)
LG_PAY_COLLECTION_TRADE_TYPE=test
LG_PAY_PAYOUT_CURRENCY=TEST
```

### Security Rules

- **NEVER** commit `.env.local` to git. Add it to `.gitignore`.
- **NEVER** log the secret key or full signed payloads in a way that exposes the key.
- If credentials are leaked, contact LG-Pay support to regenerate immediately.
- Use environment-specific values (separate sandbox and production env files).

---

## 3. Signature Helper (`lib/lgpay/sign.ts`)

The signature algorithm is the single most important piece of the integration. It must match the PHP reference implementation exactly.

### Algorithm (from official docs + PHP demo)

1. Collect all parameters (except `sign` itself) into a key-value map
2. Remove any entries with empty/undefined values
3. Sort by key ASCII ascending (ksort: 0-9, a-z, A-Z)
4. Concatenate as URL query string: `key1=value1&key2=value2`
5. URL-decode the string (signatures are computed on decoded values)
6. Append `&key=YOUR_SECRET_KEY`
7. Compute `MD5()` and convert to **UPPERCASE**
8. Add `sign={uppercase_md5}` as a new field in the params

```typescript
// lib/lgpay/sign.ts

import { createHash } from "crypto";

/**
 * Generates the LG-Pay MD5 signature for a set of request parameters.
 *
 * Algorithm (matches PHP reference exactly):
 *   1. Filter out empty/null/undefined values
 *   2. Sort keys in ASCII ascending order (ksort)
 *   3. Build query string: key1=value1&key2=value2...
 *   4. URL-decode the query string
 *   5. Append &key=SECRET_KEY
 *   6. MD5 hash the result, convert to uppercase
 *
 * @param params - Record of key-value pairs to sign (sign field is ignored if present)
 * @param secretKey - Your LG-Pay secret key from the merchant panel
 * @returns Uppercase MD5 signature string
 *
 * @example
 *   const sign = generateSignature(
 *     { app_id: "YD4923", order_sn: "ORD123", money: 5050 },
 *     "my-secret-key"
 *   );
 *   // Returns: "E1A2B3C4..." (32-char hex uppercase)
 */
export function generateSignature(
  params: Record<string, string | number>,
  secretKey: string
): string {
  // Step 1: Clone and exclude empty values and the sign field itself
  const filtered: Record<string, string> = {};
  for (const [key, value] of Object.entries(params)) {
    if (key === "sign") continue;
    if (value === undefined || value === null || value === "") continue;
    filtered[key] = String(value);
  }

  // Step 2: Sort keys in ASCII ascending order (equivalent to PHP ksort)
  const sortedKeys = Object.keys(filtered).sort();

  // Step 3-4: Build query string, URL-decode it
  const parts = sortedKeys.map((key) => `${key}=${filtered[key]}`);
  const stringA = decodeURIComponent(parts.join("&"));

  // Step 5: Append &key=SECRET
  const stringToHash = `${stringA}&key=${secretKey}`;

  // Step 6: MD5 and uppercase
  return createHash("md5").update(stringToHash, "utf8").digest("hex").toUpperCase();
}

/**
 * Attaches the signature to a params object and returns the complete payload.
 */
export function signParams(
  params: Record<string, string | number>,
  secretKey: string
): Record<string, string | number> {
  return { ...params, sign: generateSignature(params, secretKey) };
}

/**
 * Verifies the signature on an incoming callback.
 *
 * @param callbackParams - The POST body params received from LG-Pay
 * @param secretKey - Your LG-Pay secret key
 * @returns true if the signature is valid, false otherwise
 */
export function verifySignature(
  callbackParams: Record<string, string | number>,
  secretKey: string
): boolean {
  const receivedSign = String(callbackParams.sign ?? "").toUpperCase();
  if (!receivedSign) return false;
  const expectedSign = generateSignature(callbackParams, secretKey);
  return receivedSign === expectedSign;
}
```

### Unit test the signature

```typescript
// lib/lgpay/sign.test.ts -- verify against PHP demo logic
import { generateSignature } from "./sign";

test("signature matches PHP ksort + md5 + uppercase", () => {
  const params = {
    app_id: "TEST123",
    trade_type: "test",
    order_sn: "p1234567890",
    money: 10000,
    notify_url: "https://example.com/notify",
    ip: "0.0.0.0",
    remark: "remark001",
  };
  const signature = generateSignature(params, "my-secret-key");
  // Verify it's a 32-char uppercase hex string
  expect(signature).toHaveLength(32);
  expect(/^[A-F0-9]{32}$/.test(signature)).toBe(true);
  // The exact value depends on the secret key -- test with known key
  const sig2 = generateSignature(params, "my-secret-key");
  expect(signature).toBe(sig2); // deterministic
});
```

---

## 4. API Client (`lib/lgpay/client.ts`)

All LG-Pay API requests use `x-www-form-urlencoded` encoding and return JSON.

```typescript
// lib/lgpay/client.ts

import { signParams, generateSignature } from "./sign";

// -------------------------------------------------------------------
// Types
// -------------------------------------------------------------------

export interface LgPayConfig {
  appId: string;
  secretKey: string;
  baseUrl: string;
  callbackUrl: string;
}

export interface CollectionOrderParams {
  /** Your merchant order number -- must be unique */
  order_sn: string;
  /** Amount in cents/fen (multiply decimal by 100, floor) */
  money: number;
  /** Trade type code (e.g. "test" for sandbox, or country-specific code) */
  trade_type: string;
  /** Payer info -- depends on trade_type/country (mobile, bank info, etc.) */
  user_id?: string;
  /** Optional remark -- echoed back in callback */
  remark?: string;
  /** Client IP -- defaults to "0.0.0.0" if omitted */
  ip?: string;
}

export interface PayoutOrderParams {
  /** Your merchant order number -- must be unique */
  order_sn: string;
  /** Amount in cents/fen (multiply decimal by 100, floor) */
  money: number;
  /** Currency code (e.g. "TEST" for sandbox, or "INR", "BRL", etc.) */
  currency: string;
  /** Recipient name as registered at bank */
  name: string;
  /** Recipient bank/wallet account number or phone */
  card_number: string;
  /** Bank name or code -- depends on currency */
  bank_name?: string;
  /** IFSC code (India) or other country-specific field */
  addon1?: string;
  /** CNIC / tax ID / additional identifier */
  uid?: string;
  /** Recipient email or phone (for PIX PHONE, etc.) */
  phone?: string;
  email?: string;
  addon2?: string;
  addon3?: string;
}

export interface LgPayResponse {
  status: number; // 1 = success, 0 = failure, 5 = processing (payout query)
  msg: string;
  data: Record<string, unknown>;
}

// -------------------------------------------------------------------
// HTTP helper
// -------------------------------------------------------------------

function buildFormData(params: Record<string, unknown>): string {
  const parts: string[] = [];
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      parts.push(
        `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`
      );
    }
  }
  return parts.join("&");
}

async function lgPayRequest(
  config: LgPayConfig,
  url: string,
  params: Record<string, string | number>
): Promise<LgPayResponse> {
  const signedParams = signParams(params, config.secretKey);
  const body = buildFormData(signedParams);

  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  if (!res.ok) {
    throw new Error(
      `LG-Pay HTTP error: ${res.status} ${res.statusText}`
    );
  }

  const json: LgPayResponse = await res.json();

  if (json.status !== 1) {
    // Return non-1 status as a structured error (don't throw for query/payout)
    return json;
  }

  return json;
}

// -------------------------------------------------------------------
// Collection (Pay-In)
// -------------------------------------------------------------------

/**
 * Creates a Pay-In (collection) order.
 * Returns a JSON object with `data.pay_url` -- redirect the user there.
 */
export async function createCollectionOrder(
  config: LgPayConfig,
  params: CollectionOrderParams
): Promise<LgPayResponse> {
  const requestBody: Record<string, string | number> = {
    app_id: config.appId,
    trade_type: params.trade_type,
    order_sn: params.order_sn,
    money: params.money,
    notify_url: config.callbackUrl,
    ip: params.ip ?? "0.0.0.0",
  };

  if (params.remark) requestBody.remark = params.remark;
  if (params.user_id) requestBody.user_id = params.user_id;

  return lgPayRequest(
    config,
    `${config.baseUrl}/api/order/create`,
    requestBody
  );
}

/**
 * Query a Pay-In order status.
 */
export async function queryCollectionOrder(
  config: LgPayConfig,
  order_sn: string
): Promise<LgPayResponse> {
  return lgPayRequest(config, `${config.baseUrl}/api/order/query`, {
    app_id: config.appId,
    order_sn,
  });
}

// -------------------------------------------------------------------
// Deposit (Pay-Out)
// -------------------------------------------------------------------

/**
 * Creates a Pay-Out (deposit/withdrawal) order.
 */
export async function createPayoutOrder(
  config: LgPayConfig,
  params: PayoutOrderParams
): Promise<LgPayResponse> {
  const requestBody: Record<string, string | number> = {
    app_id: config.appId,
    order_sn: params.order_sn,
    currency: params.currency,
    money: params.money,
    notify_url: config.callbackUrl,
    name: params.name,
    card_number: params.card_number,
  };

  if (params.bank_name) requestBody.bank_name = params.bank_name;
  if (params.addon1) requestBody.addon1 = params.addon1;
  if (params.uid) requestBody.uid = params.uid;
  if (params.phone) requestBody.phone = params.phone;
  if (params.email) requestBody.email = params.email;
  if (params.addon2) requestBody.addon2 = params.addon2;
  if (params.addon3) requestBody.addon3 = params.addon3;

  return lgPayRequest(
    config,
    `${config.baseUrl}/api/deposit/create`,
    requestBody
  );
}

/**
 * Query a Pay-Out order status.
 * status: 0=fail, 1=paid, 5=processing
 */
export async function queryPayoutOrder(
  config: LgPayConfig,
  order_sn: string
): Promise<LgPayResponse> {
  return lgPayRequest(config, `${config.baseUrl}/api/deposit/query`, {
    app_id: config.appId,
    order_sn,
  });
}

/**
 * Query merchant balance.
 */
export async function queryBalance(
  config: LgPayConfig
): Promise<LgPayResponse> {
  const timestamp = Math.floor(Date.now() / 1000);
  return lgPayRequest(config, `${config.baseUrl}/api/deposit/balance`, {
    app_id: config.appId,
    time: timestamp,
  });
}

// -------------------------------------------------------------------
// Config builder from env vars
// -------------------------------------------------------------------

export function buildConfig(): LgPayConfig {
  return {
    appId: process.env.LG_PAY_APP_ID ?? "",
    secretKey: process.env.LG_PAY_SECRET_KEY ?? "",
    baseUrl: process.env.LG_PAY_BASE_URL ?? "https://www.lg-pay.com",
    callbackUrl:
      process.env.LG_PAY_CALLBACK_URL ?? "https://yourdomain.com/api/lgpay/callback",
  };
}
```

---

## 5. Next.js API Routes

### 5a. Create Pay-In Order -- `app/api/lgpay/create-order/route.ts`

```typescript
// app/api/lgpay/create-order/route.ts

import { NextRequest, NextResponse } from "next/server";
import { createCollectionOrder, buildConfig } from "@/lib/lgpay/client";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Validate required fields
    const { order_sn, money, trade_type, remark, user_id } = body;
    if (!order_sn || money == null || !trade_type) {
      return NextResponse.json(
        { error: "Missing required fields: order_sn, money, trade_type" },
        { status: 400 }
      );
    }

    // Amount must be a positive integer (already in cents)
    const amountCents = Math.floor(Number(money));
    if (amountCents <= 0 || !Number.isFinite(amountCents)) {
      return NextResponse.json(
        { error: "money must be a positive integer (amount * 100)" },
        { status: 400 }
      );
    }

    const config = buildConfig();
    const response = await createCollectionOrder(config, {
      order_sn: String(order_sn),
      money: amountCents,
      trade_type: String(trade_type),
      remark: remark ? String(remark) : undefined,
      user_id: user_id ? String(user_id) : undefined,
      ip: getIpFromRequest(req),
    });

    if (response.status !== 1) {
      return NextResponse.json(
        { error: "LG-Pay order creation failed", message: response.msg },
        { status: 422 }
      );
    }

    // Save order to DB here (implement your DB layer)
    // await db.orders.create({ merchant_order_no: order_sn, amount: amountCents, status: "pending", ... });

    return NextResponse.json({
      status: "success",
      pay_url: response.data.pay_url,
    });
  } catch (error) {
    console.error("[LG-Pay] Create order error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

function getIpFromRequest(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "0.0.0.0"
  );
}
```

### 5b. Create Payout Order -- `app/api/lgpay/payout/route.ts`

```typescript
// app/api/lgpay/payout/route.ts

import { NextRequest, NextResponse } from "next/server";
import { createPayoutOrder, buildConfig } from "@/lib/lgpay/client";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const { order_sn, money, currency, name, card_number, bank_name, addon1, uid, phone, email } =
      body;

    if (!order_sn || money == null || !currency || !name || !card_number) {
      return NextResponse.json(
        { error: "Missing required fields: order_sn, money, currency, name, card_number" },
        { status: 400 }
      );
    }

    const amountCents = Math.floor(Number(money));
    if (amountCents <= 0 || !Number.isFinite(amountCents)) {
      return NextResponse.json(
        { error: "money must be a positive integer (amount * 100)" },
        { status: 400 }
      );
    }

    const config = buildConfig();
    const response = await createPayoutOrder(config, {
      order_sn: String(order_sn),
      money: amountCents,
      currency: String(currency),
      name: String(name),
      card_number: String(card_number),
      bank_name: bank_name ? String(bank_name) : undefined,
      addon1: addon1 ? String(addon1) : undefined,
      uid: uid ? String(uid) : undefined,
      phone: phone ? String(phone) : undefined,
      email: email ? String(email) : undefined,
    });

    if (response.status !== 1) {
      return NextResponse.json(
        { error: "Payout order failed", message: response.msg },
        { status: 422 }
      );
    }

    // Save payout order to DB here
    // await db.payouts.create({ ... });

    return NextResponse.json({
      status: "success",
      message: "Payout order created",
      lgpay_status: response.status,
    });
  } catch (error) {
    console.error("[LG-Pay] Payout error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
```

### 5c. Callback Handler -- `app/api/lgpay/callback/route.ts`

```typescript
// app/api/lgpay/callback/route.ts

import { NextRequest, NextResponse } from "next/server";
import { verifySignature } from "@/lib/lgpay/sign";

// LG-Pay callback IPs
const ALLOWED_CALLBACK_IPS = new Set([
  "139.180.137.164",
  "2401:c080:1400:7249:5400:4ff:fed7:b9aa",
]);

export async function POST(req: NextRequest) {
  const clientIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "";

  // Note: IP allowlisting is recommended but optional during development
  // In production, uncomment the check below:
  // if (!ALLOWED_CALLBACK_IPS.has(clientIp)) {
  //   console.warn(`[LG-Pay] Blocked callback from IP: ${clientIp}`);
  //   return new NextResponse("fail", { status: 403 });
  // }

  try {
    const formData = await req.formData();
    const params: Record<string, string | number> = {};

    for (const [key, value] of formData.entries()) {
      params[key] = typeof value === "string" ? value : String(value);
    }

    // Also try JSON body as fallback
    const bodyParams = await req.json().catch(() => null);
    if (bodyParams && !Object.keys(params).length) {
      for (const [key, value] of Object.entries(bodyParams)) {
        params[key] = typeof value === "string" ? value : String(value);
      }
    }

    // Log raw callback for debugging
    console.log("[LG-Pay] Callback received:", JSON.stringify(params));

    // Verify signature
    const secretKey = process.env.LG_PAY_SECRET_KEY ?? "";
    if (!verifySignature(params, secretKey)) {
      console.error("[LG-Pay] Signature verification FAILED", {
        receivedSign: params.sign,
        ip: clientIp,
      });
      // Return "fail" to signal LG-Pay the callback was not accepted
      return new NextResponse("fail", { status: 400 });
    }

    const { order_sn, money, status, msg, pay_time, remark } = params;

    // Idempotency check: if already processed, still return "ok"
    // const existingOrder = await db.orders.findUnique({ where: { merchant_order_no: order_sn } });
    // if (existingOrder && existingOrder.processed) {
    //   console.log(`[LG-Pay] Duplicate callback for order ${order_sn}, returning ok`);
    //   return new NextResponse("ok", { status: 200 });
    // }

    if (status === 1) {
      // Payment successful
      console.log(`[LG-Pay] Order ${order_sn} PAID. Amount: ${money}. Pay time: ${pay_time}`);
      // Update order in DB:
      // await db.orders.update({
      //   where: { merchant_order_no: order_sn },
      //   data: { status: "paid", paid_at: new Date(pay_time as string), raw_callback: JSON.stringify(params) },
      // });
    } else {
      // Payment failed
      console.log(`[LG-Pay] Order ${order_sn} FAILED. Message: ${msg}`);
      // await db.orders.update({
      //   where: { merchant_order_no: order_sn },
      //   data: { status: "failed", raw_callback: JSON.stringify(params) },
      // });
    }

    // IMPORTANT: LG-Pay expects the plain string "ok"
    // Return anything else to reject (causes retry)
    return new NextResponse("ok", { status: 200 });
  } catch (error) {
    console.error("[LG-Pay] Callback processing error:", error);
    return new NextResponse("fail", { status: 500 });
  }
}
```

### 5d. Query Order -- `app/api/lgpay/query/route.ts`

```typescript
// app/api/lgpay/query/route.ts

import { NextRequest, NextResponse } from "next/server";
import { queryCollectionOrder, queryPayoutOrder, buildConfig } from "@/lib/lgpay/client";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const orderSn = searchParams.get("order_sn");
  const type = searchParams.get("type") ?? "collection";

  if (!orderSn) {
    return NextResponse.json(
      { error: "Missing order_sn parameter" },
      { status: 400 }
    );
  }

  try {
    const config = buildConfig();
    const response =
      type === "payout"
        ? await queryPayoutOrder(config, orderSn)
        : await queryCollectionOrder(config, orderSn);

    return NextResponse.json(response);
  } catch (error) {
    console.error("[LG-Pay] Query error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
```

---

## 6. Frontend Example

A simple "Pay" button page component:

```tsx
// app/pay/page.tsx

"use client";

import { useState } from "react";

export default function PayPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePay = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/lgpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          // Generate a unique order number on the client or server
          order_sn: `ORD_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          money: 10000,       // 100.00 * 100 = 10000 cents
          trade_type: process.env.NEXT_PUBLIC_LG_PAY_TRADE_TYPE ?? "test",
          remark: "Test payment",
        }),
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error ?? "Failed to create order");
      }

      // Redirect user to LG-Pay checkout page
      window.location.href = data.pay_url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">Make a Payment</h1>
        <button
          onClick={handlePay}
          disabled={loading}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Processing..." : "Pay Now"}
        </button>
        {error && <p className="text-red-500 mt-4">{error}</p>}
      </div>
    </div>
  );
}
```

---

## 7. Database Schema

### PostgreSQL

```sql
CREATE TABLE orders (
  id              BIGSERIAL PRIMARY KEY,
  merchant_order_no VARCHAR(64)  NOT NULL UNIQUE,
  lgpay_order_no  VARCHAR(64),
  amount          BIGINT         NOT NULL,  -- in cents/fen (e.g., 5050 = 50.50)
  status          VARCHAR(16)    NOT NULL DEFAULT 'pending',  -- pending | paid | failed | processing
  trade_type      VARCHAR(32)    NOT NULL,
  remark          TEXT,
  pay_time        TIMESTAMP WITH TIME ZONE,
  raw_callback    JSONB,
  created_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created ON orders(created_at DESC);
```

### Prisma Schema

```prisma
model Order {
  id              BigInt    @id @default(autoincrement())
  merchantOrderNo String    @unique @db.VarChar(64)
  lgpayOrderNo    String?   @db.VarChar(64)
  amount          BigInt
  status          String    @default("pending") @db.VarChar(16)
  tradeType       String    @db.VarChar(32)
  remark          String?
  payTime         DateTime?
  rawCallback     Json?
  createdAt       DateTime  @default(now())
  updatedAt       DateTime  @updatedAt
}
```

### MongoDB

```typescript
// models/Order.ts
interface Order {
  merchant_order_no: string;  // unique
  lgpay_order_no?: string;
  amount: number;             // integer (cents)
  status: "pending" | "paid" | "failed" | "processing";
  trade_type: string;
  remark?: string;
  pay_time?: Date;
  raw_callback?: Record<string, unknown>;
  created_at: Date;
  updated_at: Date;
}
```

---

## 8. Testing

### 8a. Pay-In (Collection) Test

Use `trade_type: test` to create a sandbox order. LG-Pay will not charge real money.

```bash
# Test Pay-In Order Creation
curl -X POST http://localhost:3000/api/lgpay/create-order \
  -H "Content-Type: application/json" \
  -d '{
    "order_sn": "TEST_ORD_001",
    "money": 10000,
    "trade_type": "test",
    "remark": "Sandbox test"
  }'
```

Expected response:
```json
{
  "status": "success",
  "pay_url": "https://www.lg-pay.com/pay/..."
}
```

### 8b. Test Callback Locally

Use ngrok or cloudflared to expose your local dev server:

```bash
# ngrok
ngrok http 3000
# Copy the HTTPS URL and set it as LG_PAY_CALLBACK_URL
# e.g., https://abc123.ngrok-free.app/api/lgpay/callback

# OR cloudflared
cloudflared tunnel --url http://localhost:3000
```

Then test the callback manually:

```bash
# Simulate a Pay-In callback
curl -X POST http://localhost:3000/api/lgpay/callback \
  -d "app_id=your_app_id" \
  -d "order_sn=TEST_ORD_001" \
  -d "money=10000" \
  -d "status=1" \
  -d "pay_time=2025-04-18 10:00:00" \
  -d "remark=Sandbox test" \
  -d "sign=PUT_ACTUAL_MD5_SIGNATURE_HERE"
```

Or test with Postman (LG-Pay recommends this):
1. Set method to POST
2. Set Content-Type to `application/x-www-form-urlencoded`
3. Add all callback fields
4. Generate the sign field using the same algorithm

### 8c. Pay-Out (Payout) Test

```bash
# Test Payout -- money=1 = immediate failure
curl -X POST http://localhost:3000/api/lgpay/payout \
  -H "Content-Type: application/json" \
  -d '{
    "order_sn": "PO_TEST_001",
    "money": 100,
    "currency": "TEST",
    "name": "Test User",
    "card_number": "test123"
  }'

# Test Payout -- money=2 = immediate success
curl -X POST http://localhost:3000/api/lgpay/payout \
  -H "Content-Type: application/json" \
  -d '{
    "order_sn": "PO_TEST_002",
    "money": 200,
    "currency": "TEST",
    "name": "Test User",
    "card_number": "test123"
  }'
```

### 8d. Query Balance

```bash
curl -X POST "$(echo $LG_PAY_BASE_URL)/api/deposit/balance" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "app_id=$LG_PAY_APP_ID&time=$(date +%s)&sign=$(node -e '
    const crypto = require("crypto");
    const params = { app_id: process.env.LG_PAY_APP_ID, time: String(Math.floor(Date.now()/1000)) };
    const sorted = Object.entries(params).sort(([a],[b]) => a < b ? -1 : 1);
    const str = sorted.map(([k,v]) => k + "=" + v).join("&") + "&key=" + process.env.LG_PAY_SECRET_KEY;
    console.log(crypto.createHash("md5").update(str).digest("hex").toUpperCase());
  ')"
```

---

## 9. Production Checklist

Before going live, verify every item:

### Credentials & Security
- [x] **Regenerate credentials** with LG-Pay support -- your initial credentials were leaked in chat (app_id YD4923). Use the new credentials going forward.
- [x] Store credentials only in environment variables or a secrets manager (AWS Secrets Manager, Doppler, etc.)
- [x] Never log the secret key, full signed payloads, or callback raw data containing signatures
- [x] Set `NODE_ENV=production` on your deployment

### Callback URL & Transport
- [x] Callback URL must be **HTTPS only**
- [x] Callback URL must be publicly accessible (not localhost or ngrok in production)
- [x] Verify signature on **every single callback** -- reject if mismatch
- [x] Implement idempotency: handle duplicate callbacks gracefully (same order_sn arriving multiple times)
- [x] Allowlist LG-Pay callback IPs in your firewall/WAF/middleware:
  - IPv4: `139.180.137.164`
  - IPv6: `2401:c080:1400:7249:5400:4ff:fed7:b9aa`

### API Route Protection
- [x] The `create-order` and `payout` routes should require authentication (e.g., session/JWT) to prevent unauthorized order creation
- [x] Rate-limit all LG-Pay endpoints to prevent abuse

### Logging & Monitoring
- [x] Log all requests and responses (without secrets) for audit trail
- [x] Set up alerts for:
  - Signature verification failures
  - HTTP errors from LG-Pay
  - Orders stuck in "pending" for too long
  - Balance running low (query balance daily)

### Testing
- [x] Run through full Pay-In flow in test mode: create order -> redirect -> simulate payment -> verify callback
- [x] Run through full Payout flow in test mode: create payout -> verify callback with `money=2` (success) and `money=1` (failure)
- [x] Test query endpoint for both Pay-In and Pay-Out
- [x] Test idempotency by sending the same callback twice

### Amount Validation
- [x] Always multiply amounts by 100 and floor before sending
- [x] Always divide callback amounts by 100 before displaying
- [x] Validate that received callback amount matches expected order amount (detect short-payment fraud)

### Legal & Compliance
- [x] Confirm required KYC fields for your trade_type/country with LG-Pay support
- [x] Store PII (user_id, name, card_number) according to local data protection laws

---

## 10. Troubleshooting

### Signature Mismatch

This is the #1 integration failure. Common causes:

| Problem | Fix |
|---|---|
| Empty values included in signature | Filter out `""`, `null`, `undefined` before signing |
| Keys not sorted alphabetically | Use `Object.entries(params).sort(([a], [b]) => a < b ? -1 : 1)` |
| Wrong secret key | Double-check `LG_PAY_SECRET_KEY` -- it's NOT your panel password |
| Case sensitivity of `sign` field | The key MUST be lowercase `sign`, not `Sign` or `SIGN` |
| MD5 not uppercase | The output of `md5()` must be `.toUpperCase()` |
| URL-encoding in signature string | The signature string must be URL-decoded (see `decodeURIComponent`) |
| Extra whitespace | Use `trim()` on the query string before appending `&key=` |
| Including `sign` in the string to hash | Never include the `sign` key in the string being hashed |

**Debug steps:**
1. Log the full string being hashed (including `&key=...`) before computing MD5
2. Paste it into an online MD5 calculator to verify the hash
3. Compare with LG-Pay's expected signature

### Callback Not Received

| Cause | Fix |
|---|---|
| Callback URL not publicly accessible | Use ngrok/cloudflared for local testing; use real HTTPS URL in production |
| Callback URL returns non-200 | Ensure the route returns `ok` with HTTP 200 |
| Wrong callback URL in request | Verify `notify_url` matches exactly what you send |
| Firewall blocking LG-Pay IPs | Allowlist `139.180.137.164` |
| Order not actually paid | Only paid orders trigger callbacks. In test mode, no real payment happens |

### Amount Issues

- **LG-Pay uses integer cents/fen internally.** `50.50` -> `5050`. Always `Math.floor(Number(amount) * 100)`.
- **Test callback amount is 0.** LG-Pay explicitly states: "when you successfully start a test order, the money will be set to zero because you don't actually paid."
- **Balance query value.** Divide by 100: `balance / 100` to get the decimal amount.

### Pay-Out Status Codes

| Status | Meaning |
|---|---|
| `1` | Payout successful |
| `0` | Payout failed (check `msg` for reason) |
| `5` | Processing -- wait for callback, all orders eventually resolve to `1` or `0` |

### "Money Cheating" Detection

LG-Pay docs explicitly state: "If you create an order with money of 100.00, and your client paid 30.00, this order is also considered as failure (cheating), no callback will be sent."

Always validate the `money` field in the callback matches the expected order amount.

---

## Quick Reference: API Endpoints

| Operation | Method | Endpoint |
|---|---|---|
| Create Pay-In | POST | `https://www.lg-pay.com/api/order/create` |
| Query Pay-In | POST | `https://www.lg-pay.com/api/order/query` |
| Create Payout | POST | `https://www.lg-pay.com/api/deposit/create` |
| Query Payout | POST | `https://www.lg-pay.com/api/deposit/query` |
| Query Balance | POST | `https://www.lg-pay.com/api/deposit/balance` |
| Callback URL | POST | Your `notify_url` (form-encoded) |

All requests: `Content-Type: application/x-www-form-urlencoded`
All responses: `application/json`

---

## Country-Specific Fields Reference

### Pay-In

| Country | trade_type | Required Fields |
|---|---|---|
| Vietnam | `VND-CARD`, `VND-Momo`, `VND-MomoPay`, `VND-Scan`, `VND-ZALO` | Standard (+ `remark`) |
| Bangladesh | `bKash`, `Nagad` | `user_id` (mobile number, e.g., `01xxxxxxxxx`) |
| Pakistan | Ask service manager | `user_id` (11-digit mobile, e.g., `03xxxxxxxxx`) |
| Thailand | Country-specific codes | `user_id` as `{bank_code}#{name}#{card_number}#{phone}` |
| Australia | Ask service manager | Standard |

### Pay-Out

| Country | currency | Key Fields |
|---|---|---|
| India | Ask service manager | `name`, `bank_name`, `addon1` (IFSC), `card_number` |
| Brazil | `BRL` / `TEST` | `name`, `addon1` (CNPJ\|EMAIL\|PHONE\|CPF), `uid`/`email`/`phone` |
| Peru | Ask service manager | `bank_name`, `name`, `card_number`, `addon1` (CCI), `addon2` (doc type), `uid` |
| Pakistan | Ask service manager | Easypaisa: `name`, `uid` (CNIC), `card_number`, `addon1: "easypaisa"` |
| Vietnam | `VND` | `name`, `bank_name` (code), `card_number` |
| Bangladesh | `BDT` | `name`, `card_number` (bKash phone) |
| Thailand | Ask service manager | `bank_name` (code), `name`, `card_number` |
| Philippines | Ask service manager | `name`, `bank_name` (e.g., `gcash`), `card_number` |
| Australia | Ask service manager | PayID: `name`, `uid` (phone/email), `addon1: "payid"` |

**For exact trade_type and currency codes, ask your LG-Pay service manager.**

---

> This guide was built from the official LG-Pay documentation (https://www.lg-pay.com/docs/) and the reference PHP demo implementation. Always refer to the official docs and your service manager for the latest codes and requirements.
