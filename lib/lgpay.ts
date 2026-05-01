import crypto from 'crypto';

/**
 * LG Pay Service — Strict implementation per official docs
 *
 * Key rules from docs:
 * - Endpoint: POST https://www.lg-pay.com/api/order/create
 * - Encoding: application/x-www-form-urlencoded
 * - money is in CENTS (×100): ₹100 = 10000
 * - Signature: MD5 uppercase with &key= suffix
 * - ip field is required (payer's IP)
 *
 * Docs: https://www.lg-pay.com/docs/
 */

const APP_ID = process.env.LGPAY_APP_ID?.trim();
const APP_KEY = process.env.LGPAY_KEY?.trim();
const BASE_URL = process.env.LGPAY_BASE_URL?.trim() || 'https://www.lg-pay.com';
const TRADE_TYPE = process.env.LGPAY_TRADE_TYPE?.trim() || 'test';

if (!APP_ID || !APP_KEY) {
  console.warn('[LG Pay] ⚠️ Missing LGPAY_APP_ID or LGPAY_KEY env variables.');
}

export class LGPayService {
  /**
   * Signature Algorithm (from docs):
   *
   * PHP reference:
   *   ksort($data);
   *   $string = http_build_query($data);
   *   $string = urldecode($string);
   *   $string = trim($string) . "&key=" . $key;
   *   return strtoupper(md5($string));
   *
   * Steps:
   *   1. Remove empty values and 'sign' key
   *   2. Sort keys by ASCII ascending (ksort)
   *   3. Build query: key1=value1&key2=value2 (urldecoded)
   *   4. Append &key={secret_key}
   *   5. MD5 → UPPERCASE
   */
  static generateSignature(params: Record<string, any>): string {
    // 1. Remove empty values and 'sign' key
    const filtered: Record<string, string> = {};
    for (const [k, v] of Object.entries(params)) {
      if (k !== 'sign' && v !== undefined && v !== null && String(v) !== '') {
        filtered[k] = String(v);
      }
    }

    // 2. Sort keys by ASCII ascending (matches PHP ksort)
    const sortedKeys = Object.keys(filtered).sort();

    // 3. Build query string (urldecoded, matches PHP http_build_query + urldecode)
    const queryString = sortedKeys
      .map(k => `${k}=${filtered[k]}`)
      .join('&');

    // 4. Append secret key
    const stringToSign = `${queryString}&key=${APP_KEY}`;

    console.log('[LG Pay] String to sign:', stringToSign);

    // 5. MD5 → UPPERCASE
    return crypto
      .createHash('md5')
      .update(stringToSign)
      .digest('hex')
      .toUpperCase();
  }

  /**
   * Create a Pay-In Order
   *
   * Gateway: POST https://www.lg-pay.com/api/order/create
   * Content-Type: application/x-www-form-urlencoded
   *
   * Required params from docs:
   *   app_id, trade_type, order_sn, money (cents), notify_url, ip, sign
   * Optional: remark, return_url
   *
   * Response: { status: 1, msg: "ok", data: { type: "url", pay_url: "http://..." } }
   */
  static async createPaymentSession(
    orderSn: string,
    amountINR: number,
    clientIp: string,
    returnUrl?: string
  ) {
    if (!APP_ID || !APP_KEY) {
      throw new Error('LG Pay credentials not configured');
    }

    const moneyInCents = Math.round(amountINR * 100);

    const params: Record<string, any> = {
      app_id: APP_ID,
      trade_type: TRADE_TYPE,
      order_sn: orderSn,
      money: moneyInCents,
      notify_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhook/lgpay`,
      ip: clientIp,
    };

    // return_url is optional — redirect user after payment
    if (returnUrl) {
      params.return_url = returnUrl;
    }

    // Generate signature and add to params
    const sign = this.generateSignature(params);
    params.sign = sign;

    // Build form body (application/x-www-form-urlencoded)
    const formBody = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      formBody.append(k, String(v));
    }

    console.log('[LG Pay] ━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('[LG Pay] Endpoint:', `${BASE_URL}/api/order/create`);
    console.log('[LG Pay] Params:', JSON.stringify(params, null, 2));
    console.log('[LG Pay] Form body:', formBody.toString());

    try {
      const response = await fetch(`${BASE_URL}/api/order/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formBody.toString(),
      });

      // Check content type
      const contentType = response.headers.get('content-type');
      const rawText = await response.text();

      console.log('[LG Pay] Response status:', response.status);
      console.log('[LG Pay] Response body:', rawText);

      // Try to parse JSON
      let data: any;
      try {
        data = JSON.parse(rawText);
      } catch {
        console.error('[LG Pay] Non-JSON response:', rawText);
        throw new Error(`LG Pay returned non-JSON (HTTP ${response.status}): ${rawText.substring(0, 200)}`);
      }

      // status: 1 = success, 0 = fail
      if (data.status !== 1) {
        throw new Error(data.msg || 'LG Pay request failed');
      }

      return data;
    } catch (error: any) {
      console.error('[LG Pay] ❌ Error:', error.message);
      throw error;
    }
  }

  /**
   * Verify callback/webhook signature
   */
  static verifySignature(params: Record<string, any>): boolean {
    const receivedSign = params.sign;
    if (!receivedSign) return false;
    const generatedSign = this.generateSignature(params);
    console.log('[LG Pay] Webhook sign check:', { received: receivedSign, generated: generatedSign });
    return receivedSign === generatedSign;
  }

  /**
   * Query Pay-In Order status
   * Gateway: POST https://www.lg-pay.com/api/order/query
   */
  static async queryOrder(orderSn: string) {
    const params: Record<string, any> = {
      app_id: APP_ID,
      order_sn: orderSn,
    };

    params.sign = this.generateSignature(params);

    const formBody = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      formBody.append(k, String(v));
    }

    try {
      const response = await fetch(`${BASE_URL}/api/order/query`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formBody.toString(),
      });

      const text = await response.text();
      try {
        return JSON.parse(text);
      } catch {
        throw new Error(`Query returned non-JSON: ${text.substring(0, 200)}`);
      }
    } catch (error: any) {
      console.error('[LG Pay] Query Error:', error.message);
      throw error;
    }
  }

  /**
   * Create a Pay-Out (Deposit/Withdrawal) Order
   * Gateway: POST https://www.lg-pay.com/api/deposit/create
   */
  static async createPayoutOrder(params: Record<string, any>) {
    if (!APP_ID || !APP_KEY) {
      throw new Error('LG Pay credentials not configured');
    }

    const payload: Record<string, any> = {
      app_id: APP_ID,
      notify_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhook/lgpay`,
      ...params,
    };

    payload.sign = this.generateSignature(payload);

    const formBody = new URLSearchParams();
    for (const [k, v] of Object.entries(payload)) {
      formBody.append(k, String(v));
    }

    console.log('[LG Pay Payout] ━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('[LG Pay Payout] Endpoint:', `${BASE_URL}/api/deposit/create`);
    console.log('[LG Pay Payout] Params:', JSON.stringify(payload, null, 2));

    try {
      const response = await fetch(`${BASE_URL}/api/deposit/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formBody.toString(),
      });

      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`Payout returned non-JSON: ${text.substring(0, 200)}`);
      }

      if (data.status !== 1) {
        throw new Error(data.msg || 'LG Pay payout request failed');
      }

      return data;
    } catch (error: any) {
      console.error('[LG Pay Payout] Error:', error.message);
      throw error;
    }
  }
}
