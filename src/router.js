/**
 * Unified HTTP Router for LeadPulse x402 (Vercel Serverless + Node HTTP).
 * Supports GET, HEAD, POST, OPTIONS cleanly. Paid endpoint accepts both GET and POST.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CANONICAL_URL, GUIDE_SLUGS, PRICING, SERVICE_ID, SERVICE_VERSION } from "./config.js";
import {
  buildAgentCard,
  buildLlmsTxt,
  buildMcpDiscovery,
  buildOpenApiSpec,
  buildRobotsTxt,
  buildSitemapXml,
  buildX402Discovery,
} from "./discovery.js";
import { enrichCompanyDomain } from "./enrichEngine.js";
import { handleMcpRequest } from "./mcp.js";
import { renderBadgeSvg, renderGuidePage, renderHomePage, renderReportPage } from "./pages.js";
import { buildZipBuffer, getKitManifest, verifyOnChainStablecoinOrder, verifyOrderToken } from "./txVerifier.js";
import { buildPaymentRequiredBody, encodeBase64Json, extractPaymentHeader, verifyAndSettleX402 } from "./x402.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ICON_PATH = path.resolve(__dirname, "../public/icon.svg");
const OG_IMAGE_PATH = path.resolve(__dirname, "../public/og.png");

function corsHeaders(extra = {}) {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, HEAD, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, PAYMENT-SIGNATURE, X-PAYMENT, Authorization, Mcp-Session-Id",
    "Access-Control-Expose-Headers": "PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-PAYMENT-RESPONSE",
    ...extra,
  };
}

function sendJson(res, status, data, extraHeaders = {}, isHead = false) {
  res.writeHead(status, corsHeaders({ "Content-Type": "application/json; charset=utf-8", ...extraHeaders }));
  res.end(isHead ? undefined : JSON.stringify(data, null, 2));
}

function sendText(res, status, text, contentType = "text/plain; charset=utf-8", isHead = false) {
  res.writeHead(status, corsHeaders({ "Content-Type": contentType }));
  res.end(isHead ? undefined : text);
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

function getBaseUrl(req) {
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  if (!host) return CANONICAL_URL;
  const proto =
    req.headers["x-forwarded-proto"] ||
    (String(host).startsWith("127.0.0.1") || String(host).startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function routeRequest(req, res, deps = {}) {
  const rawMethod = String(req.method || "GET").toUpperCase();
  if (rawMethod === "OPTIONS") {
    res.writeHead(204, corsHeaders());
    return res.end();
  }
  const isHead = rawMethod === "HEAD";
  const method = isHead ? "GET" : rawMethod;

  const fetchFn = deps.fetchFn || fetch;
  const resolveDns = deps.resolveDns !== false;
  const baseUrl = getBaseUrl(req);
  const urlObj = new URL(req.url || "/", baseUrl);
  const pathname = urlObj.pathname;
  const query = Object.fromEntries(urlObj.searchParams.entries());

  if (pathname === "/icon.svg" && method === "GET") {
    return sendText(res, 200, fs.readFileSync(ICON_PATH, "utf8"), "image/svg+xml; charset=utf-8", isHead);
  }

  if (pathname === "/og.png" && method === "GET" && fs.existsSync(OG_IMAGE_PATH)) {
    res.writeHead(200, corsHeaders({ "Content-Type": "image/png" }));
    return res.end(isHead ? undefined : fs.readFileSync(OG_IMAGE_PATH));
  }

  if (pathname === "/api/health" && method === "GET") {
    return sendJson(res, 200, { ok: true, service: SERVICE_ID, version: SERVICE_VERSION }, {}, isHead);
  }

  if ((pathname === "/.well-known/x402.json" || pathname === "/.well-known/x402" || pathname === "/api/x402/catalog") && method === "GET") {
    return sendJson(res, 200, buildX402Discovery(baseUrl), {}, isHead);
  }

  if (pathname === "/.well-known/mcp.json" && method === "GET") {
    return sendJson(res, 200, buildMcpDiscovery(baseUrl), {}, isHead);
  }

  if ((pathname === "/.well-known/agent-card.json" || pathname === "/.well-known/agent.json") && method === "GET") {
    return sendJson(res, 200, buildAgentCard(baseUrl), {}, isHead);
  }

  if (pathname === "/openapi.json" && method === "GET") {
    return sendJson(res, 200, buildOpenApiSpec(baseUrl), {}, isHead);
  }

  if (pathname === "/llms.txt" && method === "GET") {
    return sendText(res, 200, buildLlmsTxt(baseUrl), "text/plain; charset=utf-8", isHead);
  }

  if (pathname === "/robots.txt" && method === "GET") {
    return sendText(res, 200, buildRobotsTxt(baseUrl), "text/plain; charset=utf-8", isHead);
  }

  if (pathname === "/sitemap.xml" && method === "GET") {
    return sendText(res, 200, buildSitemapXml(baseUrl), "application/xml; charset=utf-8", isHead);
  }

  if (pathname === "/api/kit-manifest" && method === "GET") {
    return sendJson(res, 200, getKitManifest(), {}, isHead);
  }

  if (pathname === "/api/enrich" && method === "GET") {
    const target = query.domain || query.url || "linear.app";
    try {
      const data = await enrichCompanyDomain(target, { fetchFn, resolveDns });
      return sendJson(res, 200, data, {}, isHead);
    } catch (err) {
      return sendJson(res, 400, { error: "invalid_target", message: err.message }, {}, isHead);
    }
  }

  if (pathname === "/api/prospect-dossier" && (method === "GET" || rawMethod === "POST")) {
    let bodyParams = {};
    if (rawMethod === "POST") {
      try {
        bodyParams = await readJsonBody(req);
      } catch {
        bodyParams = {};
      }
    }
    const merged = { ...query, ...bodyParams };
    const target = merged.domain || merged.url || "linear.app";
    const resourceUrl = `${baseUrl}/api/prospect-dossier`;
    const description =
      "Full B2B company enrichment, 28-signature tech stack & ATS hiring radar, DoH MX/DMARC, RDAP domain age & 3 outbound hooks ($0.015 Base USDC).";

    const paymentHeader = extractPaymentHeader(req.headers);
    if (!paymentHeader) {
      const challenge = buildPaymentRequiredBody({
        amountAtomic: PRICING.dossierAtomic,
        resourceUrl,
        description,
      });
      return sendJson(
        res,
        402,
        challenge,
        { "PAYMENT-REQUIRED": encodeBase64Json(challenge) },
        isHead
      );
    }

    try {
      const result = await enrichCompanyDomain(target, { fetchFn, resolveDns });
      const settle = await verifyAndSettleX402({
        headers: req.headers,
        amountAtomic: PRICING.dossierAtomic,
        resourceUrl,
        description,
        fetchFn,
      });
      if (!settle.ok) {
        const challenge = buildPaymentRequiredBody({
          amountAtomic: PRICING.dossierAtomic,
          resourceUrl,
          description,
        });
        return sendJson(
          res,
          402,
          { ...challenge, paymentError: settle.reason },
          { "PAYMENT-REQUIRED": encodeBase64Json(challenge) },
          isHead
        );
      }

      const encodedSettlement = encodeBase64Json(settle.settlement || { ok: true, payer: settle.payer });
      return sendJson(
        res,
        200,
        { paid: true, payer: settle.payer, dossier: result },
        {
          "PAYMENT-RESPONSE": encodedSettlement,
          "X-PAYMENT-RESPONSE": encodedSettlement,
        },
        isHead
      );
    } catch (err) {
      return sendJson(res, 400, { error: "invalid_target", message: err.message }, {}, isHead);
    }
  }

  if (pathname === "/api/verify-tx" && rawMethod === "POST") {
    let body = {};
    try {
      body = await readJsonBody(req);
    } catch {
      return sendJson(res, 400, { verified: false, error: "Invalid JSON body" });
    }
    const result = await verifyOnChainStablecoinOrder({
      txHash: body.txHash,
      chain: body.chain || "base",
      minAmountUsd: PRICING.kitUsd,
      fetchFn,
    });
    return sendJson(res, result.verified ? 200 : 400, result);
  }

  if (pathname === "/api/download-kit" && method === "GET") {
    const check = verifyOrderToken(query.token);
    if (!check.valid) {
      return sendJson(res, 403, { error: "unauthorized", reason: check.reason }, {}, isHead);
    }
    const zip = buildZipBuffer();
    res.writeHead(
      200,
      corsHeaders({
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="leadpulse-enrichment-kit-v1.0.zip"',
        "Content-Length": String(zip.length),
      })
    );
    return res.end(isHead ? undefined : zip);
  }

  if (pathname === "/mcp" && rawMethod === "POST") {
    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      return sendJson(res, 400, { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
    }
    const rpcRes = await handleMcpRequest(body, { fetchFn, resolveDns });
    return sendJson(res, 200, rpcRes);
  }

  if (pathname === "/mcp" && method === "GET") {
    return sendJson(res, 200, buildMcpDiscovery(baseUrl), {}, isHead);
  }

  if (pathname === "/badge.svg" && method === "GET") {
    const target = query.domain || query.url || "linear.app";
    try {
      const result = await enrichCompanyDomain(target, { fetchFn, resolveDns });
      return sendText(res, 200, renderBadgeSvg(result), "image/svg+xml; charset=utf-8", isHead);
    } catch (err) {
      return sendJson(res, 400, { error: "invalid_target", message: err.message }, {}, isHead);
    }
  }

  if ((pathname === "/report" || pathname.startsWith("/report/")) && method === "GET") {
    const pathSlug = pathname.startsWith("/report/") ? decodeURIComponent(pathname.slice(8)) : "";
    const target = query.domain || query.url || pathSlug || "linear.app";
    try {
      const result = await enrichCompanyDomain(target, { fetchFn, resolveDns });
      return sendText(res, 200, renderReportPage(result), "text/html; charset=utf-8", isHead);
    } catch (err) {
      return sendJson(res, 400, { error: "invalid_target", message: err.message }, {}, isHead);
    }
  }

  if (pathname.startsWith("/guides/") && method === "GET") {
    const slug = pathname.slice(8).replace(/\/$/, "");
    const guide = GUIDE_SLUGS.find((g) => g.slug === slug);
    if (!guide) {
      return sendText(res, 404, "Guide not found", "text/plain; charset=utf-8", isHead);
    }
    return sendText(res, 200, renderGuidePage(guide), "text/html; charset=utf-8", isHead);
  }

  if (pathname === "/" && method === "GET") {
    return sendText(res, 200, renderHomePage(), "text/html; charset=utf-8", isHead);
  }

  return sendJson(res, 404, { error: "not_found", path: pathname }, {}, isHead);
}
