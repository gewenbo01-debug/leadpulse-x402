/**
 * Server-rendered HTML pages, shareable /report, dynamic /badge.svg, and 5 SEO guides for LeadPulse x402.
 */

import {
  CANONICAL_URL,
  GITHUB_REPO_URL,
  GLAMA_CONNECTOR_URL,
  GUIDE_SLUGS,
  PAYMENT_PORTAL,
  PAYPAL_KIT_URL,
  PAY_TO_ADDRESS,
  PRICING,
  SERVICE_NAME,
} from "./config.js";
import { getKitManifest } from "./txVerifier.js";

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function baseHead({ title, description, canonicalPath = "/", jsonLd = null }) {
  const canonical = `${CANONICAL_URL}${canonicalPath}`;
  const ogImg = `${CANONICAL_URL}/og.png`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="keywords" content="Clearbit alternative, B2B company enrichment, SaaS tech stack detector, ATS hiring scraper, x402 sales agent API, MCP enrichment" />
  <meta name="author" content="Gewenbo" />
  <meta name="robots" content="index, follow" />
  <meta name="theme-color" content="#070b14" />
  <link rel="icon" href="/icon.svg" type="image/svg+xml" />
  <link rel="canonical" href="${esc(canonical)}" />
  <link rel="alternate" hreflang="en" href="${esc(canonical)}" />
  <link rel="alternate" hreflang="x-default" href="${esc(canonical)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonical)}" />
  <meta property="og:site_name" content="Psyverse" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="${esc(ogImg)}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${esc(ogImg)}" />
  ${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ""}
  <script src="https://dashboard.psyverse.fun/tracker.js" defer></script>
  <style>
    :root {
      --bg: #070b14;
      --surface: #0f172a;
      --surface-2: #162035;
      --border: #24324d;
      --text: #e2e8f0;
      --muted: #94a3b8;
      --cyan: #38bdf8;
      --green: #10b981;
      --amber: #f59e0b;
      --red: #f43f5e;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 64px 20px 72px;
      background: radial-gradient(circle at top right, #10243e 0%, var(--bg) 55%);
      color: var(--text);
      font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      line-height: 1.6;
    }
    a { color: var(--cyan); text-decoration: none; }
    a:hover { text-decoration: underline; }
    .wrap { max-width: 1080px; margin: 0 auto; }
    .nav { display: flex; flex-wrap: wrap; gap: 14px; justify-content: space-between; align-items: center; margin-bottom: 28px; padding-bottom: 14px; border-bottom: 1px solid var(--border); }
    .brand { font-weight: 800; font-size: 1.1rem; letter-spacing: 0.02em; color: #fff; display: flex; align-items: center; gap: 10px; }
    .nav-links { display: flex; flex-wrap: wrap; gap: 16px; font-size: 0.92rem; }
    .badge-pill { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 0.78rem; font-weight: 700; background: rgba(56,189,248,0.14); color: var(--cyan); border: 1px solid rgba(56,189,248,0.35); }
    h1 { font-size: clamp(1.9rem, 3.6vw, 2.85rem); line-height: 1.15; margin: 14px 0 14px; color: #fff; }
    h2 { font-size: 1.4rem; margin: 0 0 14px; color: #fff; }
    h3 { font-size: 1.08rem; margin: 0 0 10px; color: #fff; }
    .hero-sub { font-size: 1.06rem; color: var(--muted); max-width: 820px; margin-bottom: 24px; }
    .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 20px; margin-top: 22px; }
    .grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 16px; margin-top: 18px; }
    .card { background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 22px; }
    .stat { font-size: 1.75rem; font-weight: 800; color: #fff; margin: 6px 0; }
    .muted { color: var(--muted); font-size: 0.92rem; }
    .btn { display: inline-block; padding: 11px 18px; border-radius: 10px; font-weight: 700; font-size: 0.95rem; border: none; cursor: pointer; background: linear-gradient(135deg, var(--cyan), var(--green)); color: #05131c; text-decoration: none; }
    .btn:hover { opacity: 0.93; text-decoration: none; }
    .btn-ghost { background: var(--surface-2); color: var(--text); border: 1px solid var(--border); }
    .input-row { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 12px; }
    input, select { flex: 1; min-width: 220px; padding: 11px 14px; border-radius: 10px; border: 1px solid var(--border); background: #091021; color: #fff; font-size: 0.96rem; }
    pre { background: #050912; border: 1px solid var(--border); border-radius: 10px; padding: 14px; overflow-x: auto; font-size: 0.85rem; color: #cbd5e1; }
    code { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 0.88em; color: #7dd3fc; }
    .tag { display: inline-block; padding: 3px 9px; border-radius: 6px; font-size: 0.78rem; margin: 3px 5px 3px 0; background: rgba(16,185,129,0.14); color: #6ee7b7; border: 1px solid rgba(16,185,129,0.3); }
    .tag-warn { background: rgba(245,158,11,0.15); color: #fcd34d; border-color: rgba(245,158,11,0.35); }
    .footer { margin-top: 48px; padding-top: 22px; border-top: 1px solid var(--border); display: flex; flex-wrap: wrap; gap: 16px; justify-content: space-between; font-size: 0.88rem; color: var(--muted); }
  </style>
</head>
<body>
<div class="wrap">
  <header class="nav">
    <a class="brand" href="/">
      <img src="/icon.svg" alt="LeadPulse icon" width="26" height="26" />
      <span>${esc(SERVICE_NAME)}</span>
    </a>
    <nav class="nav-links">
      <a href="/#probe">Live Probe</a>
      <a href="/report?domain=linear.app">Sample Dossier</a>
      <a href="/#checkout">$29 Outbound Kit</a>
      <a href="/guides/b2b-company-enrichment-without-clearbit">Guides</a>
      <a href="https://sovereign-ai.psyverse.fun">All-21-Kit Bundle ($59)</a>
    </nav>
  </header>`;
}

function baseFoot() {
  return `
  <footer class="footer">
    <div>
      Built by <a href="https://psyverse.fun">Gewenbo / Psyverse</a> ·
      <a href="${esc(GITHUB_REPO_URL)}">GitHub</a> ·
      <a href="${esc(GLAMA_CONNECTOR_URL)}">Glama MCP Connector</a> ·
      <a href="${esc(PAYMENT_PORTAL)}">Sovereign Payment Portal</a>
    </div>
    <div>
      x402 Base USDC: <code>${esc(PAY_TO_ADDRESS)}</code> (<code>gewenbo.eth</code>)
    </div>
  </footer>
</div>
</body>
</html>`;
}

export function renderHomePage() {
  const manifest = getKitManifest();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SERVICE_NAME,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Cross-platform, HTTP, MCP",
    url: CANONICAL_URL,
    offers: [
      { "@type": "Offer", price: "0", priceCurrency: "USD", name: "Free Live Domain Enrichment Probe" },
      { "@type": "Offer", price: String(PRICING.dossierUsd), priceCurrency: "USD", name: "x402 Prospect Dossier API Call" },
      { "@type": "Offer", price: String(PRICING.kitUsd), priceCurrency: "USD", name: "LeadPulse B2B Enrichment & Outbound Kit ZIP" },
    ],
  };

  return `${baseHead({
    title: "LeadPulse x402 — Stop $349/mo Clearbit Loss | Live B2B Domain Enrichment in 1.5s",
    description:
      "$349/mo Clearbit & Apollo seats burn margin on stale rows. Probe 28 live tech stack, ATS hiring, MX/DMARC & RDAP signals in 1.5s or pay $0.015 via x402.",
    canonicalPath: "/",
    jsonLd,
  })}
  <section>
    <span class="badge-pill">Save $4,188/yr vs Clearbit/Apollo · 28 Live Signals in 1.5s · Base x402 + MCP</span>
    <h1>Stop Burning $349/mo on Stale Clearbit &amp; Apollo Seats — Enrich Any B2B Domain Live in 1.5s</h1>
    <p class="hero-sub">
      Teams lose $4,188/yr paying per-seat B2B data taxes for 6-month-old cached records, and generic AI cold emails fail because they miss live triggers.
      After 52 hours benchmarking 140+ SaaS domains, we built LeadPulse: it probes live HTTP headers, 28 tech/billing/ATS signatures, Cloudflare DoH MX/DMARC, and IANA RDAP age in 1.5s—so sales agents pay $0.015 USDC per dossier instead of $349/mo.
    </p>
    <div style="display:flex;flex-wrap:wrap;gap:12px;">
      <a class="btn" href="#probe">Enrich a Domain Free</a>
      <a class="btn btn-ghost" href="#checkout">Get the $${PRICING.kitUsd} Outbound Kit (${manifest.totalFiles} Files)</a>
      <a class="btn btn-ghost" href="/report?domain=linear.app">View Live linear.app Dossier</a>
    </div>
  </section>

  <section class="grid-3">
    <div class="card">
      <div class="muted">Live Tech &amp; ATS Signals</div>
      <div class="stat">28</div>
      <div class="muted">Detects Next.js, Vercel, Stripe, Paddle, PostHog, Intercom, Greenhouse, Lever &amp; Ashby directly from production HTML/headers.</div>
    </div>
    <div class="card">
      <div class="muted">Per-Call x402 API Price</div>
      <div class="stat">$0.015</div>
      <div class="muted">Base USDC via EIP-3009 on <code>/api/prospect-dossier</code> (vs $0.03–$0.10 elsewhere, 0 subscriptions).</div>
    </div>
    <div class="card">
      <div class="muted">Standalone Code Kit</div>
      <div class="stat">$${PRICING.kitUsd}</div>
      <div class="muted">${manifest.totalFiles} production ESM files (${manifest.totalLines} lines) + batch CSV pipeline &amp; 5-chain verifier.</div>
    </div>
  </section>

  <section id="probe" class="card" style="margin-top:24px;">
    <h2>Live B2B Domain Enrichment Probe (Zero API Keys)</h2>
    <p class="muted">Enter any company domain (e.g. <code>linear.app</code>, <code>supabase.com</code>, <code>vercel.com</code>, <code>resend.com</code>) to extract live stack, ATS hiring board, Google Workspace/M365 MX, DMARC policy, RDAP domain age, ICP score, and 3 outbound hooks.</p>
    <form id="enrich-form" class="input-row">
      <input id="domain-input" type="text" value="linear.app" placeholder="company.com" required />
      <button class="btn" type="submit">Run Live Enrichment</button>
      <a id="share-report-link" class="btn btn-ghost" href="/report?domain=linear.app">Open Shareable Report</a>
    </form>
    <div id="enrich-result" style="margin-top:16px;">
      <pre id="enrich-json">Click "Run Live Enrichment" to inspect live HTTP, DoH DNS, RDAP &amp; GitHub signals...</pre>
    </div>
  </section>

  <section class="grid-2">
    <div class="card">
      <h3>Machine &amp; AI Agent Integration (x402 + MCP + A2A)</h3>
      <p class="muted">Built for autonomous SDR agents, Claude Desktop, Cursor, and Codex CLI. Zero SSRF risk, read-only annotated MCP tools, and PayAPI Canary-compliant 402 responses.</p>
      <pre>curl -s "https://leadpulse.psyverse.fun/api/enrich?domain=linear.app"
curl -i "https://leadpulse.psyverse.fun/api/prospect-dossier?domain=linear.app"
npx -y github:gewenbo01-debug/leadpulse-x402 --enrich linear.app</pre>
      <div class="muted">
        Discovery: <a href="/.well-known/agent-card.json">A2A Agent Card</a> ·
        <a href="/.well-known/mcp.json">MCP Card</a> ·
        <a href="/.well-known/x402.json">x402 Catalog</a> ·
        <a href="/openapi.json">OpenAPI 3.1</a> ·
        <a href="/llms.txt">llms.txt</a>
      </div>
    </div>

    <div id="checkout" class="card">
      <h3>Unlock the $${PRICING.kitUsd} LeadPulse Outbound Kit (${manifest.totalFiles} Files ZIP)</h3>
      <p class="muted">Ship unlimited batch CSV enrichment inside your own repo—zero per-seat tax. Includes SSRF-safe enricher, 28-signature DB, DoH MX/DMARC probe, batch CSV script, cold-email hook generator, and 5-chain USDC/USDT verifier.</p>
      <p style="font-size:0.9rem;">
        Send <strong>$${PRICING.kitUsd} USDC or USDT</strong> on Base, Arbitrum, Polygon, Ethereum, or Optimism to:<br/>
        <code>${esc(PAY_TO_ADDRESS)}</code> (<code>gewenbo.eth</code>)
      </p>
      <div class="input-row">
        <select id="tx-chain" style="max-width:170px;">
          <option value="base">Base (USDC)</option>
          <option value="arbitrum">Arbitrum (USDC/USDT)</option>
          <option value="polygon">Polygon (USDC/USDT)</option>
          <option value="ethereum">Ethereum (USDC/USDT)</option>
          <option value="optimism">Optimism (USDC/USDT)</option>
        </select>
        <input id="tx-hash" type="text" placeholder="0x... 64-hex tx hash" />
        <button id="verify-btn" class="btn" type="button">Verify &amp; Download ZIP</button>
      </div>
      <div id="verify-status" class="muted" style="margin-top:10px;"></div>
      <div style="margin-top:14px;display:flex;flex-wrap:wrap;gap:10px;">
        <a class="btn btn-ghost" href="${esc(PAYPAL_KIT_URL)}" target="_blank" rel="noopener">Pay $${PRICING.kitUsd} via PayPal</a>
        <a class="btn btn-ghost" href="${esc(PAYMENT_PORTAL)}" target="_blank" rel="noopener">WeChat / Alipay Portal</a>
        <a class="btn btn-ghost" href="https://sovereign-ai.psyverse.fun/#checkout">All-21-Kit Bundle ($59)</a>
      </div>
    </div>
  </section>

  <section class="card" style="margin-top:22px;">
    <h3>Programmatic B2B Enrichment &amp; Outbound Playbooks</h3>
    <ul>
      ${GUIDE_SLUGS.map((g) => `<li><a href="/guides/${esc(g.slug)}">${esc(g.title)}</a></li>`).join("")}
    </ul>
  </section>

  <script>
    const form = document.getElementById("enrich-form");
    const domInput = document.getElementById("domain-input");
    const pre = document.getElementById("enrich-json");
    const shareLink = document.getElementById("share-report-link");

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const d = domInput.value.trim();
      shareLink.href = "/report?domain=" + encodeURIComponent(d);
      pre.textContent = "Probing live HTTP headers, HTML stack, Cloudflare DoH MX/DMARC, IANA RDAP & GitHub...";
      try {
        const res = await fetch("/api/enrich?domain=" + encodeURIComponent(d));
        const data = await res.json();
        pre.textContent = JSON.stringify(data, null, 2);
      } catch (err) {
        pre.textContent = "Error: " + err.message;
      }
    });

    document.getElementById("verify-btn").addEventListener("click", async () => {
      const chain = document.getElementById("tx-chain").value;
      const txHash = document.getElementById("tx-hash").value.trim();
      const status = document.getElementById("verify-status");
      status.textContent = "Verifying on-chain receipt...";
      try {
        const res = await fetch("/api/verify-tx", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chain, txHash }),
        });
        const data = await res.json();
        if (data.verified && data.downloadUrl) {
          status.innerHTML = '<span style="color:#10b981;">Verified $' + data.amountUsd + ' ' + data.tokenSymbol + '!</span> <a href="' + data.downloadUrl + '">Download ZIP Now</a>';
        } else {
          status.textContent = data.error || "Verification failed.";
        }
      } catch (err) {
        status.textContent = "Error: " + err.message;
      }
    });
  </script>
${baseFoot()}`;
}

export function renderReportPage(result) {
  const badgeUrl = `/badge.svg?domain=${encodeURIComponent(result.domain)}`;
  return `${baseHead({
    title: `${result.companyName} (${result.domain}) — LeadPulse B2B Dossier (ICP ${result.icpGrade})`,
    description: `Live enrichment for ${result.domain}: ICP ${result.icpScore}/100 (${result.icpGrade}), ${result.emailProvider}, DMARC ${result.dmarcPolicy}, ${result.techStackCount} stack signals.`,
    canonicalPath: `/report?domain=${encodeURIComponent(result.domain)}`,
  })}
  <section class="card">
    <span class="badge-pill">Live SSR B2B Prospect Dossier · ${esc(result.domain)}</span>
    <h1>${esc(result.companyName)} — ICP Score ${result.icpScore}/100 (Grade ${esc(result.icpGrade)})</h1>
    <p class="hero-sub">${esc(result.description || `Live HTTP, DNS, RDAP & tech stack enrichment for ${result.domain}.`)}</p>
    <div style="margin:12px 0;">
      <img src="${esc(badgeUrl)}" alt="LeadPulse ICP Badge" />
    </div>
    <div class="grid-3">
      <div class="card">
        <div class="muted">Email &amp; Deliverability</div>
        <div class="stat" style="font-size:1.25rem;">${esc(result.emailProvider)}</div>
        <div class="muted">DMARC: <code>${esc(result.dmarcPolicy)}</code> · SPF: <code>${result.hasSpf ? "present" : "missing"}</code></div>
      </div>
      <div class="card">
        <div class="muted">Hiring &amp; ATS Signal</div>
        <div class="stat" style="font-size:1.25rem;">${esc(result.atsPlatform || (result.isHiring ? "Careers Active" : "None Detected"))}</div>
        <div class="muted">Est. Spend: ${esc(result.estimatedMonthlySaaSSpend)}</div>
      </div>
      <div class="card">
        <div class="muted">RDAP Age &amp; GitHub</div>
        <div class="stat" style="font-size:1.25rem;">${result.domainAgeYears !== null ? `${result.domainAgeYears} yrs` : "N/A"}</div>
        <div class="muted">${result.github?.available ? `GitHub: ${result.github.publicRepos} repos` : `HTTP ${result.httpStatus || "N/A"}`}</div>
      </div>
    </div>

    <div style="margin-top:20px;">
      <h3>Detected Tech Stack (${result.techStackCount})</h3>
      <div>
        ${
          result.techStack.length
            ? result.techStack.map((t) => `<span class="tag">${esc(t.name)} (${esc(t.category)})</span>`).join("")
            : '<span class="tag tag-warn">No standard SaaS script signatures exposed</span>'
        }
      </div>
    </div>

    <div style="margin-top:20px;">
      <h3>Tailored Outbound Cold-Email Opener</h3>
      <pre>${esc(result.coldEmailOpener)}</pre>
      <h3>3 Live Signal Hooks</h3>
      <ul>
        ${result.outboundHooks.map((h) => `<li><strong>${esc(h.signal)}:</strong> ${esc(h.angle)}</li>`).join("")}
      </ul>
    </div>

    <div style="margin-top:16px;">
      <h3>Embed README / CRM Badge</h3>
      <pre>![LeadPulse ICP](${esc(`${CANONICAL_URL}${badgeUrl}`)})</pre>
    </div>
  </section>
${baseFoot()}`;
}

export function renderBadgeSvg(result) {
  const label = `LeadPulse ICP ${result.icpGrade} (${result.icpScore}/100)`;
  const right = `${result.techStackCount} stack · ${result.emailProvider}`;
  const leftW = Math.max(150, label.length * 7.2 + 20);
  const rightW = Math.max(150, right.length * 6.8 + 20);
  const totalW = Math.round(leftW + rightW);
  const color = result.icpScore >= 80 ? "#10b981" : result.icpScore >= 60 ? "#38bdf8" : "#f59e0b";

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="24" role="img" aria-label="${esc(label)}: ${esc(right)}">
  <rect width="${Math.round(leftW)}" height="24" rx="4" fill="#0f172a"/>
  <rect x="${Math.round(leftW)}" width="${Math.round(rightW)}" height="24" rx="4" fill="${color}"/>
  <text x="${Math.round(leftW / 2)}" y="16" fill="#e2e8f0" font-family="ui-monospace,monospace" font-size="11" font-weight="700" text-anchor="middle">${esc(label)}</text>
  <text x="${Math.round(leftW + rightW / 2)}" y="16" fill="#06121a" font-family="ui-monospace,monospace" font-size="11" font-weight="700" text-anchor="middle">${esc(right)}</text>
</svg>`;
}

export function renderGuidePage(guide) {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return `${baseHead({
    title: `${guide.title} | ${SERVICE_NAME}`,
    description: guide.description,
    canonicalPath: `/guides/${guide.slug}`,
    jsonLd: faqSchema,
  })}
  <article class="card">
    <span class="badge-pill">LeadPulse Playbook · Zero-API-Key Enrichment</span>
    <h1>${esc(guide.title)}</h1>
    <p class="hero-sub">${esc(guide.description)}</p>
    <h2>Frequently Asked Questions</h2>
    ${guide.faqs
      .map(
        (f) => `<div style="margin:14px 0;padding:14px;background:#091021;border-radius:10px;border:1px solid var(--border);">
      <h3 style="margin:0 0 6px;">${esc(f.q)}</h3>
      <p class="muted" style="margin:0;">${esc(f.a)}</p>
    </div>`
      )
      .join("")}
    <div style="margin-top:20px;display:flex;flex-wrap:wrap;gap:12px;">
      <a class="btn" href="/#probe">Test Live Domain Probe Free</a>
      <a class="btn btn-ghost" href="/#checkout">Download the $${PRICING.kitUsd} Enrichment Kit</a>
    </div>
  </article>
${baseFoot()}`;
}
