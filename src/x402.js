/**
 * x402 Payment Required (v2 + v1 normalized) verification & settlement via PayAI Facilitator on Base Mainnet.
 */

import { BASE_USDC_ADDRESS, FACILITATOR_URL, PAYMENT_PORTAL, PAY_TO_ADDRESS } from "./config.js";

export function buildPaymentRequirements({ amountAtomic, resourceUrl, description }) {
  return {
    scheme: "exact",
    network: "eip155:8453",
    amount: String(amountAtomic),
    asset: BASE_USDC_ADDRESS,
    payTo: PAY_TO_ADDRESS,
    maxTimeoutSeconds: 120,
    extra: {
      name: "USD Coin",
      version: "2",
      resource: resourceUrl,
      description,
    },
  };
}

export function buildPaymentRequiredBody({ amountAtomic, resourceUrl, description }) {
  const requirements = buildPaymentRequirements({ amountAtomic, resourceUrl, description });
  const priceUsd = (Number(amountAtomic) / 1e6).toFixed(4).replace(/0+$/, "").replace(/\.$/, "");

  return {
    x402Version: 2,
    error: "Payment Required",
    message: `This endpoint requires $${priceUsd} USDC on Base (eip155:8453) via x402.`,
    resource: {
      url: resourceUrl,
      description,
      mimeType: "application/json",
    },
    accepts: [requirements],
    extensions: {
      bazaar: {
        name: "LeadPulse x402",
        discoverable: true,
        category: "enrichment",
        tags: [
          "b2b-enrichment",
          "company-snapshot",
          "prospect-brief",
          "tech-stack",
          "sales-agent",
          "rdap",
          "mcp",
          "x402",
          "base-usdc",
        ],
        info: {
          input: {
            type: "http",
            method: "GET",
            queryParams: {
              domain: "linear.app",
            },
            headers: {
              "PAYMENT-SIGNATURE": "x402 EIP-3009 USDC payment signature (Base mainnet)",
            },
          },
          output: {
            type: "json",
            example: {
              domain: "linear.app",
              companyName: "Linear",
              icpScore: 92,
              icpGrade: "A",
              emailProvider: "Google Workspace",
              atsPlatform: "Ashby",
              techStackCount: 7,
              domainAgeYears: 6.8,
            },
          },
        },
        schema: {
          $schema: "https://json-schema.org/draft/2020-12/schema",
          type: "object",
          properties: {
            input: {
              type: "object",
              properties: {
                method: { type: "string", const: "GET" },
                queryParams: {
                  type: "object",
                  properties: {
                    domain: { type: "string", description: "Target company domain (e.g. linear.app)" },
                  },
                  required: ["domain"],
                },
              },
              required: ["method", "queryParams"],
            },
            output: {
              type: "object",
              properties: {
                type: { type: "string", const: "json" },
                example: { type: "object" },
              },
            },
          },
        },
      },
    },
    human_fallback: {
      payment_portal: PAYMENT_PORTAL,
      ens: "gewenbo.eth",
      wallet: PAY_TO_ADDRESS,
      note: "For the $29 LeadPulse B2B Enrichment & Outbound Kit ZIP, visit https://leadpulse.psyverse.fun/#checkout or https://psyverse.fun/payment.",
    },
  };
}

export function encodeBase64Json(obj) {
  return Buffer.from(JSON.stringify(obj), "utf8").toString("base64");
}

export function extractPaymentHeader(headers, meta = null) {
  const rawV2 = headers["payment-signature"] || headers["PAYMENT-SIGNATURE"];
  const rawV1 = headers["x-payment"] || headers["X-PAYMENT"];
  const raw = rawV2 || rawV1;
  if (!raw) return null;
  try {
    const json = Buffer.from(String(raw).trim(), "base64").toString("utf8");
    return { version: rawV2 ? 2 : 1, payload: JSON.parse(json), raw };
  } catch {
    if (meta) meta.parseError = true;
    return null;
  }
}

export async function verifyAndSettleX402({
  headers,
  amountAtomic,
  resourceUrl,
  description,
  fetchFn = fetch,
}) {
  const meta = { parseError: false };
  const parsed = extractPaymentHeader(headers, meta);
  if (!parsed) {
    return {
      ok: false,
      reason: meta.parseError ? "malformed_payment_header" : "missing_payment_header",
    };
  }

  const requirements = buildPaymentRequirements({ amountAtomic, resourceUrl, description });
  const payloadObj = parsed.payload;
  const version = Number(payloadObj?.x402Version || (payloadObj?.network === "base" ? 1 : 0) || parsed.version || 2);
  const accepted =
    payloadObj && typeof payloadObj === "object"
      ? {
          scheme: payloadObj.accepted?.scheme || requirements.scheme,
          network: payloadObj.accepted?.network || payloadObj.network || requirements.network,
          amount: String(payloadObj.accepted?.amount || requirements.amount),
          asset: payloadObj.accepted?.asset || requirements.asset,
          payTo: payloadObj.accepted?.payTo || requirements.payTo,
          maxTimeoutSeconds: payloadObj.accepted?.maxTimeoutSeconds || requirements.maxTimeoutSeconds,
          extra: payloadObj.accepted?.extra || requirements.extra,
        }
      : requirements;

  const normalizedPayload =
    version === 1
      ? { ...payloadObj, x402Version: 1 }
      : {
          ...payloadObj,
          x402Version: 2,
          accepted,
        };
  const paymentRequirements =
    version === 1
      ? {
          scheme: "exact",
          network: "base",
          maxAmountRequired: String(amountAtomic),
          resource: resourceUrl,
          description,
          mimeType: "application/json",
          payTo: PAY_TO_ADDRESS,
          maxTimeoutSeconds: 120,
          asset: BASE_USDC_ADDRESS,
          extra: { name: "USD Coin", version: "2" },
        }
      : requirements;

  const verifyBody = {
    x402Version: version,
    paymentPayload: normalizedPayload,
    paymentRequirements,
  };

  try {
    const verifyRes = await fetchFn(`${FACILITATOR_URL}/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(verifyBody),
    });
    const verifyJson = await verifyRes.json().catch(() => ({}));
    if (!verifyRes.ok || !verifyJson.isValid) {
      return {
        ok: false,
        reason: verifyJson.invalidReason || verifyJson.error || `verify_failed_${verifyRes.status}`,
      };
    }

    const settleRes = await fetchFn(`${FACILITATOR_URL}/settle`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(verifyBody),
    });
    const settleJson = await settleRes.json().catch(() => ({}));
    if (!settleRes.ok || settleJson.success === false) {
      return {
        ok: false,
        reason: settleJson.errorReason || settleJson.error || `settle_failed_${settleRes.status}`,
      };
    }

    return {
      ok: true,
      payer: verifyJson.payer || settleJson.payer || "unknown",
      settlement: settleJson,
    };
  } catch (err) {
    return { ok: false, reason: `facilitator_error:${err.message}` };
  }
}
