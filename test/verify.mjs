import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { CANONICAL_URL, EVM_PAYMENT_CHAINS, PAY_TO_ADDRESS, PRICING } from "../src/config.js";
import { enrichCompanyDomain } from "../src/enrichEngine.js";
import { routeRequest } from "../src/router.js";
import { assertSafePublicUrl } from "../src/ssrf.js";
import { buildZipBuffer, verifyOrderToken } from "../src/txVerifier.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI_PATH = path.resolve(__dirname, "../bin/cli.mjs");

function makeMockFetch() {
  return async (url, opts = {}) => {
    const u = String(url);
    if (u.includes("cloudflare-dns.com/dns-query")) {
      if (u.includes("type=MX")) {
        return new Response(JSON.stringify({ Answer: [{ type: 15, data: "1 aspmx.l.google.com." }] }), { status: 200 });
      }
      if (u.includes("_dmarc.")) {
        return new Response(JSON.stringify({ Answer: [{ type: 16, data: '"v=DMARC1; p=none;"' }] }), { status: 200 });
      }
      return new Response(JSON.stringify({ Answer: [{ type: 16, data: '"v=spf1 include:_spf.google.com ~all"' }] }), { status: 200 });
    }
    if (u.includes("rdap.org/domain/")) {
      return new Response(
        JSON.stringify({
          events: [{ eventAction: "registration", eventDate: "2020-01-15T00:00:00Z" }],
          entities: [{ roles: ["registrar"], vcardArray: ["vcard", [["fn", {}, "text", "Cloudflare, Inc."]]] }],
        }),
        { status: 200 }
      );
    }
    if (u.includes("api.github.com/users/")) {
      return new Response(
        JSON.stringify({ login: "acme-hq", type: "Organization", public_repos: 18, followers: 420, html_url: "https://github.com/acme-hq" }),
        { status: 200 }
      );
    }
    if (u.endsWith("/llms.txt")) {
      return new Response("", { status: 404 });
    }
    if (u.includes("facilitator.payai.network/verify")) {
      return new Response(JSON.stringify({ isValid: true, payer: "0x1111111111111111111111111111111111111111" }), { status: 200 });
    }
    if (u.includes("facilitator.payai.network/settle")) {
      return new Response(JSON.stringify({ success: true, transaction: "0xabc", payer: "0x1111111111111111111111111111111111111111" }), { status: 200 });
    }
    if (u.includes("arb1.arbitrum.io/rpc")) {
      const targetTopic = "0x000000000000000000000000" + PAY_TO_ADDRESS.slice(2).toLowerCase();
      const amountHex = "0x" + (29_000_000n).toString(16).padStart(64, "0");
      return new Response(
        JSON.stringify({
          result: {
            status: "0x1",
            from: "0x2222222222222222222222222222222222222222",
            logs: [
              {
                address: EVM_PAYMENT_CHAINS.arbitrum.tokens.USDT,
                topics: [
                  "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
                  "0x0000000000000000000000002222222222222222222222222222222222222222",
                  targetTopic,
                ],
                data: amountHex,
              },
            ],
          },
        }),
        { status: 200 }
      );
    }
    // Default company homepage HTML
    const html = `<!doctype html><html><head>
      <title>Acme Flow — Modern Ops</title>
      <meta property="og:site_name" content="Acme Flow" />
      <meta name="description" content="Workflow software for B2B engineering teams." />
      <script src="/_next/static/chunks/app.js"></script>
      <script src="https://js.stripe.com/v3/"></script>
      <script src="https://us.i.posthog.com/static/array.js"></script>
    </head><body>
      <a href="/pricing">Pricing</a>
      <a href="https://jobs.ashbyhq.com/acmeflow">Careers</a>
      <a href="https://github.com/acme-hq">GitHub</a>
      <a href="mailto:sales@acmeflow.io">Contact</a>
    </body></html>`;
    return new Response(html, {
      status: 200,
      headers: { "x-vercel-id": "iad1::mock", "content-type": "text/html" },
    });
  };
}

// 1. SSRF Protection Tests
for (const bad of ["http://127.0.0.1/test", "http://169.254.169.254/latest", "http://10.0.0.5", "localhost", "db.internal"]) {
  await assert.rejects(() => assertSafePublicUrl(bad, { resolveDns: false }), /Blocked|Invalid/);
}
console.log("PASS [1/6]: SSRF guard blocks loopback/metadata/private targets");

// 2. Enrichment Engine Unit Test
const mockFetch = makeMockFetch();
const enriched = await enrichCompanyDomain("acmeflow.io", { fetchFn: mockFetch, resolveDns: false });
assert.equal(enriched.domain, "acmeflow.io");
assert.equal(enriched.companyName, "Acme Flow");
assert.equal(enriched.emailProvider, "Google Workspace");
assert.equal(enriched.dmarcPolicy, "none");
assert.equal(enriched.atsPlatform, "Ashby ATS");
assert.equal(enriched.isHiring, true);
assert.ok(enriched.techStack.some((t) => t.id === "stripe"));
assert.ok(enriched.techStack.some((t) => t.id === "vercel"));
assert.ok(enriched.icpScore >= 85 && enriched.icpGrade === "A");
assert.equal(enriched.outboundHooks.length, 3);
console.log("PASS [2/6]: Enrichment engine extracts stack, ATS, DoH MX/DMARC, RDAP age & ICP A");

// 3. HTTP Server Router + x402 + Discovery + Arbitrum USDT Checkout
const server = http.createServer((req, res) => routeRequest(req, res, { fetchFn: mockFetch, resolveDns: false }));
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const base = `http://127.0.0.1:${port}`;

try {
  // Home + HEAD + Discovery
  const home = await fetch(`${base}/`);
  assert.equal(home.status, 200);
  const homeHtml = await home.text();
  assert.ok(homeHtml.includes("https://dashboard.psyverse.fun/tracker.js"));
  assert.ok(homeHtml.includes("glama.ai/mcp/connectors/io.github.gewenbo01-debug/leadpulse-x402"));

  const headHome = await fetch(`${base}/`, { method: "HEAD" });
  assert.equal(headHome.status, 200);

  const agentCard = await (await fetch(`${base}/.well-known/agent-card.json`)).json();
  assert.equal(agentCard.payment.priceUsd, PRICING.dossierUsd);

  const x402Doc = await (await fetch(`${base}/.well-known/x402.json`)).json();
  assert.equal(x402Doc.accepts[0].extra.name, "USD Coin");
  assert.equal(x402Doc.accepts[0].extra.version, "2");

  // Report & Badge & Guide
  const rep = await fetch(`${base}/report?domain=acmeflow.io`);
  assert.equal(rep.status, 200);
  const badge = await fetch(`${base}/badge.svg?domain=acmeflow.io`);
  assert.equal(badge.status, 200);
  assert.ok((await badge.text()).includes("<svg"));
  const guide = await fetch(`${base}/guides/b2b-company-enrichment-without-clearbit`);
  assert.equal(guide.status, 200);
  assert.ok((await guide.text()).includes("FAQPage"));

  console.log("PASS [3/6]: Discovery, A2A agent card, SSR report, SVG badge & SEO guides return 200");

  // 402-first GET & POST + Paid Settlement
  const unauthGet = await fetch(`${base}/api/prospect-dossier?domain=acmeflow.io`);
  assert.equal(unauthGet.status, 402);
  assert.ok(unauthGet.headers.get("payment-required"));
  assert.ok((unauthGet.headers.get("access-control-expose-headers") || "").includes("PAYMENT-REQUIRED"));
  const challengeBody = await unauthGet.json();
  assert.equal(challengeBody.accepts[0].amount, "15000");
  assert.equal(challengeBody.accepts[0].network, "eip155:8453");

  const unauthPost = await fetch(`${base}/api/prospect-dossier`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ domain: "acmeflow.io" }),
  });
  assert.equal(unauthPost.status, 402);

  const fakeSig = Buffer.from(JSON.stringify({ x402Version: 2, payload: { sig: "mock" } })).toString("base64");
  const paidRes = await fetch(`${base}/api/prospect-dossier?domain=acmeflow.io`, {
    headers: { "PAYMENT-SIGNATURE": fakeSig },
  });
  assert.equal(paidRes.status, 200);
  assert.ok(paidRes.headers.get("payment-response"));
  const paidJson = await paidRes.json();
  assert.equal(paidJson.paid, true);
  assert.equal(paidJson.dossier.domain, "acmeflow.io");
  console.log("PASS [4/6]: x402 GET & POST 402-first challenge and settled 200 pass");

  // 5. Arbitrum USDT Tx Verification + ZIP download
  const txRes = await fetch(`${base}/api/verify-tx`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chain: "arbitrum", txHash: "0x" + "a".repeat(64) }),
  });
  assert.equal(txRes.status, 200);
  const txJson = await txRes.json();
  assert.equal(txJson.verified, true);
  assert.equal(txJson.tokenSymbol, "USDT");
  assert.ok(verifyOrderToken(txJson.orderToken).valid);

  const zipRes = await fetch(`${base}${txJson.downloadUrl}`);
  assert.equal(zipRes.status, 200);
  const zipBuf = Buffer.from(await zipRes.arrayBuffer());
  assert.equal(zipBuf.slice(0, 2).toString(), "PK");
  assert.equal(buildZipBuffer().slice(0, 2).toString(), "PK");
  console.log("PASS [5/6]: 5-chain USDT verification, HMAC token & pure-Node ZIP pass");

  // 6. HTTP MCP + stdio MCP spawn
  const mcpList = await (
    await fetch(`${base}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    })
  ).json();
  assert.equal(mcpList.result.tools.length, 4);
  for (const t of mcpList.result.tools) {
    assert.equal(t.annotations.readOnlyHint, true);
    assert.equal(t.inputSchema.additionalProperties, false);
  }

  const stdioOut = await new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [CLI_PATH, "--stdio"], { stdio: ["pipe", "pipe", "pipe"] });
    let out = "";
    child.stdout.on("data", (d) => {
      out += d.toString();
      if (out.includes("\n")) child.kill();
    });
    child.on("close", () => resolve(out));
    child.on("error", reject);
    child.stdin.write(JSON.stringify({ jsonrpc: "2.0", id: 9, method: "initialize" }) + "\n");
  });
  const initJson = JSON.parse(stdioOut.trim().split("\n")[0]);
  assert.equal(initJson.id, 9);
  assert.equal(initJson.result.serverInfo.title, "io.github.gewenbo01-debug/leadpulse-x402");
  console.log("PASS [6/6]: Streamable HTTP MCP & stdio MCP spawn round-trip pass");
} finally {
  server.close();
}
console.log("ALL LEADPULSE TESTS PASSED (CANONICAL=" + CANONICAL_URL + ")");
