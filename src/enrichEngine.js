/**
 * LeadPulse Zero-API-Key B2B Enrichment Engine:
 * - Strict SSRF validation via assertSafePublicUrl
 * - Live HTML/Headers 28-signature tech stack & ATS hiring detector
 * - Cloudflare DoH MX / SPF / DMARC probe
 * - IANA RDAP domain registration age & registrar probe
 * - Public GitHub org velocity check + deterministic ICP & outbound hooks
 */

import { assertSafePublicUrl } from "./ssrf.js";

export const TECH_SIGNATURES = [
  // Frontend / Site Builder
  { id: "nextjs", name: "Next.js", category: "Frontend", test: (h, b) => /_next\/static|__NEXT_DATA__/i.test(b) || /nextjs/i.test(h["x-powered-by"] || "") },
  { id: "nuxt", name: "Nuxt", category: "Frontend", test: (h, b) => /__NUXT__|\/_nuxt\//i.test(b) },
  { id: "astro", name: "Astro", category: "Frontend", test: (h, b) => /astro-island|generator["'][^>]*Astro/i.test(b) },
  { id: "remix", name: "Remix", category: "Frontend", test: (h, b) => /__remixContext/i.test(b) },
  { id: "webflow", name: "Webflow", category: "Frontend", test: (h, b) => /website-files\.com|data-wf-domain|generator["'][^>]*Webflow/i.test(b) },
  { id: "framer", name: "Framer", category: "Frontend", test: (h, b) => /framerusercontent\.com|framer\.com\/m\//i.test(b) },
  { id: "shopify", name: "Shopify", category: "Frontend", test: (h, b) => /cdn\.shopify\.com|Shopify\.theme/i.test(b) || Boolean(h["x-shopid"]) },
  { id: "wordpress", name: "WordPress", category: "Frontend", test: (h, b) => /wp-content\/|wp-includes\//i.test(b) },

  // Edge / Hosting
  { id: "vercel", name: "Vercel", category: "Edge", test: (h, b) => Boolean(h["x-vercel-id"] || /vercel/i.test(h["server"] || "")) },
  { id: "cloudflare", name: "Cloudflare", category: "Edge", test: (h, b) => Boolean(h["cf-ray"] || /cloudflare/i.test(h["server"] || "")) },
  { id: "cloudfront", name: "AWS CloudFront", category: "Edge", test: (h, b) => Boolean(h["x-amz-cf-id"] || /cloudfront/i.test(h["via"] || "")) },
  { id: "fastly", name: "Fastly", category: "Edge", test: (h, b) => Boolean(h["x-served-by"] && /cache-/i.test(h["x-served-by"])) },
  { id: "netlify", name: "Netlify", category: "Edge", test: (h, b) => Boolean(h["x-nf-request-id"] || /netlify/i.test(h["server"] || "")) },
  { id: "flyio", name: "Fly.io", category: "Edge", test: (h, b) => Boolean(h["fly-request-id"]) },

  // Billing / Payments
  { id: "stripe", name: "Stripe", category: "Billing", test: (h, b) => /js\.stripe\.com|checkout\.stripe\.com|billing\.stripe\.com/i.test(b) },
  { id: "paddle", name: "Paddle", category: "Billing", test: (h, b) => /cdn\.paddle\.com|paddle\.js/i.test(b) },
  { id: "lemonsqueezy", name: "Lemon Squeezy", category: "Billing", test: (h, b) => /lemonsqueezy\.com\/js\/lemon\.js|assets\.lemonsqueezy\.com/i.test(b) },
  { id: "chargebee", name: "Chargebee", category: "Billing", test: (h, b) => /js\.chargebee\.com/i.test(b) },

  // Analytics / Product Telemetry
  { id: "posthog", name: "PostHog", category: "Analytics", test: (h, b) => /us\.i\.posthog\.com|app\.posthog\.com|posthog\.init/i.test(b) },
  { id: "plausible", name: "Plausible", category: "Analytics", test: (h, b) => /plausible\.io\/js\//i.test(b) },
  { id: "segment", name: "Segment", category: "Analytics", test: (h, b) => /cdn\.segment\.com\/analytics\.js/i.test(b) },
  { id: "ga4", name: "Google Analytics / GTM", category: "Analytics", test: (h, b) => /googletagmanager\.com\/|gtag\(["']config["']/i.test(b) },
  { id: "mixpanel", name: "Mixpanel", category: "Analytics", test: (h, b) => /cdn\.mxpnl\.com|mixpanel\.init/i.test(b) },

  // Support / CRM
  { id: "intercom", name: "Intercom", category: "Support", test: (h, b) => /widget\.intercom\.io|intercomSettings/i.test(b) },
  { id: "zendesk", name: "Zendesk", category: "Support", test: (h, b) => /static\.zdassets\.com|zendesk\.com/i.test(b) },
  { id: "hubspot", name: "HubSpot", category: "Support", test: (h, b) => /js\.hs-scripts\.com|hsforms\.net/i.test(b) },
  { id: "crisp", name: "Crisp", category: "Support", test: (h, b) => /client\.crisp\.chat/i.test(b) },

  // Hiring / ATS
  { id: "greenhouse", name: "Greenhouse ATS", category: "ATS", test: (h, b) => /boards\.greenhouse\.io|job-boards\.greenhouse\.io/i.test(b) },
  { id: "lever", name: "Lever ATS", category: "ATS", test: (h, b) => /jobs\.lever\.co/i.test(b) },
  { id: "ashby", name: "Ashby ATS", category: "ATS", test: (h, b) => /jobs\.ashbyhq\.com/i.test(b) },
  { id: "workable", name: "Workable ATS", category: "ATS", test: (h, b) => /apply\.workable\.com/i.test(b) },
  { id: "rippling", name: "Rippling ATS", category: "ATS", test: (h, b) => /ats\.rippling\.com/i.test(b) },
];

export function extractApexDomain(hostname) {
  const clean = String(hostname || "").toLowerCase().replace(/^www\./, "");
  const parts = clean.split(".").filter(Boolean);
  if (parts.length <= 2) return clean;
  const twoPartTlds = new Set(["co.uk", "org.uk", "com.au", "co.jp", "com.br", "com.sg"]);
  const tail2 = parts.slice(-2).join(".");
  if (twoPartTlds.has(tail2) && parts.length >= 3) {
    return parts.slice(-3).join(".");
  }
  return parts.slice(-2).join(".");
}

export function detectTechStack({ headers = {}, html = "" }) {
  const normHeaders = {};
  for (const [k, v] of Object.entries(headers)) {
    normHeaders[k.toLowerCase()] = String(v);
  }
  const detected = [];
  for (const sig of TECH_SIGNATURES) {
    try {
      if (sig.test(normHeaders, html)) {
        detected.push({ id: sig.id, name: sig.name, category: sig.category });
      }
    } catch {
      // Ignore individual regex failures
    }
  }
  return detected;
}

function decodeHtmlEntities(str) {
  return String(str || "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .trim();
}

export function parseHtmlSignals(html, domain) {
  const body = String(html || "");
  const titleMatch = body.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const ogSiteMatch =
    body.match(/<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']+)["']/i) ||
    body.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:site_name["']/i);
  const descMatch =
    body.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
    body.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i) ||
    body.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i);

  const rawTitle = titleMatch ? decodeHtmlEntities(titleMatch[1].replace(/\s+/g, " ")) : "";
  const companyName =
    (ogSiteMatch && decodeHtmlEntities(ogSiteMatch[1])) ||
    (rawTitle ? rawTitle.split(/\s[|\-–—:]\s/)[0].trim().slice(0, 60) : domain);

  const description = descMatch ? decodeHtmlEntities(descMatch[1]).slice(0, 260) : "";

  // Emails (filter out common asset/example noise)
  const emailMatches = body.match(/\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,10}\b/g) || [];
  const emails = [];
  for (const em of emailMatches) {
    const low = em.toLowerCase();
    if (/\.(png|jpg|jpeg|svg|webp|gif|css|js)$/i.test(low)) continue;
    if (low.includes("example.com") || low.includes("sentry.io") || low.includes("wixpress")) continue;
    if (!emails.includes(low)) emails.push(low);
    if (emails.length >= 6) break;
  }

  // Social links
  const socials = {};
  const ghMatch = body.match(/https?:\/\/(?:www\.)?github\.com\/([a-zA-Z0-9_-]{2,40})(?:\/|["'\s<])/i);
  if (ghMatch && !["features", "pricing", "enterprise", "topics", "explore", "login"].includes(ghMatch[1].toLowerCase())) {
    socials.github = `https://github.com/${ghMatch[1]}`;
    socials.githubOrg = ghMatch[1];
  }
  const xMatch = body.match(/https?:\/\/(?:www\.)?(?:twitter\.com|x\.com)\/([a-zA-Z0-9_]{2,25})(?:\/|["'\s<])/i);
  if (xMatch && !["intent", "share", "home", "search"].includes(xMatch[1].toLowerCase())) {
    socials.x = `https://x.com/${xMatch[1]}`;
  }
  const liMatch = body.match(/https?:\/\/(?:www\.)?linkedin\.com\/company\/([a-zA-Z0-9_-]{2,60})/i);
  if (liMatch) socials.linkedin = `https://www.linkedin.com/company/${liMatch[1]}`;
  const discMatch = body.match(/https?:\/\/(?:www\.)?(?:discord\.gg|discord\.com\/invite)\/([a-zA-Z0-9_-]{2,32})/i);
  if (discMatch) socials.discord = `https://discord.gg/${discMatch[1]}`;

  // Key conversion / buying-intent paths
  const keyPages = {
    pricing: /href=["'][^"']*\/pricing[^"']*["']/i.test(body),
    careers: /href=["'][^"']*\/(?:careers|jobs)[^"']*["']|greenhouse\.io|lever\.co|ashbyhq\.com/i.test(body),
    docs: /href=["'][^"']*(?:\/docs|docs\.)[^"']*["']/i.test(body),
    changelog: /href=["'][^"']*\/(?:changelog|releases|updates)[^"']*["']/i.test(body),
    bookDemo: /book a demo|request demo|schedule a call|contact sales/i.test(body),
  };

  return { companyName, rawTitle, description, emails, socials, keyPages };
}

export function classifyEmailProvider(mxRecords = []) {
  const joined = mxRecords.map((r) => String(r).toLowerCase()).join(" ");
  if (!joined) return "No MX / Unknown";
  if (joined.includes("google.com") || joined.includes("googlemail.com")) return "Google Workspace";
  if (joined.includes("protection.outlook.com") || joined.includes("mail.microsoft")) return "Microsoft 365";
  if (joined.includes("protonmail.ch")) return "Proton Mail";
  if (joined.includes("zoho.")) return "Zoho Mail";
  if (joined.includes("fastmail.com")) return "Fastmail";
  if (joined.includes("mimecast") || joined.includes("pphosted")) return "Enterprise Gateway (Mimecast/Proofpoint)";
  return "Custom / Self-Hosted MX";
}

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 3500, fetchFn = fetch) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetchFn(url, { ...options, signal: controller.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function probeDohDns(domain, fetchFn = fetch) {
  const dohHeaders = { Accept: "application/dns-json" };
  const [mxJson, txtJson, dmarcJson] = await Promise.all([
    fetchJsonWithTimeout(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=MX`, { headers: dohHeaders }, 3500, fetchFn),
    fetchJsonWithTimeout(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(domain)}&type=TXT`, { headers: dohHeaders }, 3500, fetchFn),
    fetchJsonWithTimeout(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(`_dmarc.${domain}`)}&type=TXT`, { headers: dohHeaders }, 3500, fetchFn),
  ]);

  const mxRecords = (mxJson?.Answer || [])
    .filter((a) => a.type === 15)
    .map((a) => String(a.data || "").replace(/^\d+\s+/, "").replace(/\.$/, ""));

  const txtRecords = (txtJson?.Answer || [])
    .filter((a) => a.type === 16)
    .map((a) => String(a.data || "").replace(/^"|"$/g, ""));

  const dmarcRecords = (dmarcJson?.Answer || [])
    .filter((a) => a.type === 16)
    .map((a) => String(a.data || "").replace(/^"|"$/g, ""));

  const spfRecord = txtRecords.find((t) => t.toLowerCase().startsWith("v=spf1")) || null;
  const dmarcRecord = dmarcRecords.find((t) => t.toLowerCase().startsWith("v=dmarc1")) || null;

  let dmarcPolicy = "missing";
  if (dmarcRecord) {
    const m = dmarcRecord.match(/p=(none|quarantine|reject)/i);
    dmarcPolicy = m ? m[1].toLowerCase() : "present";
  }

  return {
    mxRecords,
    emailProvider: classifyEmailProvider(mxRecords),
    hasSpf: Boolean(spfRecord),
    dmarcPolicy,
    dmarcRecord,
  };
}

export async function probeRdapAge(apexDomain, fetchFn = fetch) {
  const tld = String(apexDomain).split(".").pop()?.toLowerCase();
  const rdapUrl =
    tld === "com"
      ? `https://rdap.verisign.com/com/v1/domain/${encodeURIComponent(apexDomain)}`
      : tld === "net"
        ? `https://rdap.verisign.com/net/v1/domain/${encodeURIComponent(apexDomain)}`
        : `https://rdap.org/domain/${encodeURIComponent(apexDomain)}`;
  const data = await fetchJsonWithTimeout(
    rdapUrl,
    { headers: { Accept: "application/rdap+json, application/json", "User-Agent": "LeadPulse-x402/1.0" } },
    5000,
    fetchFn
  );
  if (!data) return { available: false, registeredAt: null, domainAgeYears: null, registrar: null };

  const regEvent = (data.events || []).find((e) => e.eventAction === "registration");
  const registeredAt = regEvent?.eventDate || null;
  let domainAgeYears = null;
  if (registeredAt) {
    const ms = Date.now() - Date.parse(registeredAt);
    if (!Number.isNaN(ms) && ms > 0) {
      domainAgeYears = Number((ms / (1000 * 60 * 60 * 24 * 365.25)).toFixed(1));
    }
  }

  let registrar = null;
  for (const ent of data.entities || []) {
    if ((ent.roles || []).includes("registrar") && Array.isArray(ent.vcardArray)) {
      const fnProp = (ent.vcardArray[1] || []).find((p) => p[0] === "fn");
      if (fnProp && fnProp[3]) {
        registrar = String(fnProp[3]);
        break;
      }
    }
  }

  return { available: true, registeredAt, domainAgeYears, registrar };
}

export async function probeGithubOrg(orgName, fetchFn = fetch) {
  if (!orgName) return { available: false };
  const data = await fetchJsonWithTimeout(
    `https://api.github.com/users/${encodeURIComponent(orgName)}`,
    { headers: { Accept: "application/vnd.github+json", "User-Agent": "LeadPulse-x402/1.0" } },
    3000,
    fetchFn
  );
  if (!data || !data.login) return { available: false };
  return {
    available: true,
    login: data.login,
    type: data.type,
    publicRepos: Number(data.public_repos || 0),
    followers: Number(data.followers || 0),
    url: data.html_url || `https://github.com/${data.login}`,
  };
}

export function buildIcpAndHooks({ domain, htmlSignals, techStack, dnsSignals, rdap, github, hasLlmsTxt }) {
  let score = 35; // baseline live resolving business domain
  const reasons = [];

  if (htmlSignals.keyPages.pricing) {
    score += 12;
    reasons.push("Public /pricing page confirms self-serve or tiered revenue model");
  }
  if (htmlSignals.keyPages.careers || techStack.some((t) => t.category === "ATS")) {
    score += 14;
    reasons.push("Active hiring signal (careers link or ATS board detected)");
  }
  if (techStack.some((t) => t.category === "Billing")) {
    score += 10;
    reasons.push("Live payment/billing stack detected");
  }
  if (techStack.length >= 4) {
    score += 8;
    reasons.push(`${techStack.length} production stack signatures confirm active engineering investment`);
  }
  if (dnsSignals.emailProvider === "Google Workspace" || dnsSignals.emailProvider === "Microsoft 365") {
    score += 8;
    reasons.push(`Corporate MX on ${dnsSignals.emailProvider}`);
  }
  if (rdap.domainAgeYears !== null) {
    if (rdap.domainAgeYears >= 2) {
      score += 8;
      reasons.push(`Established domain age (${rdap.domainAgeYears} yrs)`);
    } else if (rdap.domainAgeYears < 0.25) {
      score -= 10;
      reasons.push("Fresh domain (< 90 days) — higher churn / pre-revenue risk");
    }
  }
  if (github.available && github.publicRepos >= 5) {
    score += 5;
    reasons.push(`Active GitHub presence (${github.publicRepos} public repos)`);
  }

  score = Math.max(0, Math.min(100, score));
  const icpGrade = score >= 85 ? "A" : score >= 70 ? "B" : score >= 55 ? "C" : score >= 40 ? "D" : "F";

  const spendTier =
    score >= 82
      ? "$3,500–$15,000+/mo SaaS & Infra Spend"
      : score >= 65
        ? "$800–$3,500/mo SaaS & Infra Spend"
        : "$100–$800/mo Early-Stage Stack";

  const atsMatch = techStack.find((t) => t.category === "ATS");
  const billingMatch = techStack.find((t) => t.category === "Billing");
  const edgeMatch = techStack.find((t) => t.category === "Edge");

  const hooks = [];
  if (atsMatch) {
    hooks.push({
      signal: `${atsMatch.name} Hiring`,
      angle: `${htmlSignals.companyName} links ${atsMatch.name} on its live site—budget is actively open for team expansion right now.`,
    });
  } else if (htmlSignals.keyPages.careers) {
    hooks.push({
      signal: "Active Careers Page",
      angle: `${htmlSignals.companyName} advertises open roles at ${domain}/careers—strong proxy for active operating budget.`,
    });
  }

  if (dnsSignals.dmarcPolicy === "missing" || dnsSignals.dmarcPolicy === "none") {
    hooks.push({
      signal: `DMARC ${dnsSignals.dmarcPolicy}`,
      angle: `${domain} runs ${dnsSignals.emailProvider} but DMARC is ${dnsSignals.dmarcPolicy}—outbound/transactional inbox placement is exposed to spoofing or bulk-sender throttles.`,
    });
  }

  if (!hasLlmsTxt) {
    hooks.push({
      signal: "Missing /llms.txt",
      angle: `${domain} currently returns no /llms.txt index—AI search engines (ChatGPT/Perplexity/Claude) lack structured citation entrypoints.`,
    });
  }

  if (billingMatch || edgeMatch) {
    hooks.push({
      signal: `${[edgeMatch?.name, billingMatch?.name].filter(Boolean).join(" + ")} Stack`,
      angle: `Detected ${[edgeMatch?.name, billingMatch?.name].filter(Boolean).join(" + ")} in production—easy technical hook for margin, checkout, or DevOps offers.`,
    });
  }

  if (hooks.length === 0) {
    hooks.push({
      signal: `${dnsSignals.emailProvider} Corporate Domain`,
      angle: `${htmlSignals.companyName} (${domain}) runs ${dnsSignals.emailProvider} with ${techStack.length} detected web signals.`,
    });
  }

  const primaryHook = hooks[0];
  const coldEmailOpener = `Noticed ${htmlSignals.companyName} (${domain}) is ${
    atsMatch ? `actively hiring via ${atsMatch.name}` : `running ${edgeMatch ? edgeMatch.name : "a live web stack"}`
  } on ${dnsSignals.emailProvider}. ${primaryHook.angle} Worth a 2-minute benchmark against teams at your stage?`;

  return {
    icpScore: score,
    icpGrade,
    estimatedMonthlySaaSSpend: spendTier,
    scoringReasons: reasons,
    outboundHooks: hooks.slice(0, 3),
    coldEmailOpener,
  };
}

export async function enrichCompanyDomain(
  rawInput,
  { fetchFn = fetch, resolveDns = true } = {}
) {
  const parsed = await assertSafePublicUrl(rawInput, { resolveDns });
  const hostname = parsed.hostname.toLowerCase();
  const apexDomain = extractApexDomain(hostname);
  const targetUrl = `${parsed.protocol}//${hostname}/`;

  let statusCode = null;
  let finalUrl = targetUrl;
  let headers = {};
  let html = "";
  let fetchError = null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetchFn(targetUrl, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        "User-Agent": "LeadPulse-x402/1.0 (+https://leadpulse.psyverse.fun)",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    statusCode = res.status;
    finalUrl = res.url || targetUrl;
    if (res.headers && typeof res.headers.forEach === "function") {
      res.headers.forEach((v, k) => {
        headers[k.toLowerCase()] = v;
      });
    } else if (res.headers && typeof res.headers === "object") {
      for (const [k, v] of Object.entries(res.headers)) {
        headers[k.toLowerCase()] = String(v);
      }
    }
    const text = await res.text();
    html = text.slice(0, 160 * 1024);
  } catch (err) {
    fetchError = err.message;
  } finally {
    clearTimeout(timer);
  }

  const llmsController = new AbortController();
  const llmsTimer = setTimeout(() => llmsController.abort(), 2500);
  const llmsCheckPromise = fetchFn(`${parsed.protocol}//${hostname}/llms.txt`, {
    method: "HEAD",
    signal: llmsController.signal,
    headers: { "User-Agent": "LeadPulse-x402/1.0" },
  })
    .then((r) => r.ok)
    .catch(() => false)
    .finally(() => clearTimeout(llmsTimer));

  const htmlSignals = parseHtmlSignals(html, hostname);
  const techStack = detectTechStack({ headers, html });

  const [dnsSignals, rdap, github, hasLlmsTxt] = await Promise.all([
    probeDohDns(apexDomain, fetchFn),
    probeRdapAge(apexDomain, fetchFn),
    probeGithubOrg(htmlSignals.socials.githubOrg, fetchFn),
    llmsCheckPromise,
  ]);

  const icp = buildIcpAndHooks({
    domain: apexDomain,
    htmlSignals,
    techStack,
    dnsSignals,
    rdap,
    github,
    hasLlmsTxt,
  });

  const atsPlatform = techStack.find((t) => t.category === "ATS")?.name || null;

  return {
    domain: apexDomain,
    hostname,
    finalUrl,
    httpStatus: statusCode,
    fetchError,
    companyName: htmlSignals.companyName,
    description: htmlSignals.description,
    icpScore: icp.icpScore,
    icpGrade: icp.icpGrade,
    estimatedMonthlySaaSSpend: icp.estimatedMonthlySaaSSpend,
    emailProvider: dnsSignals.emailProvider,
    dmarcPolicy: dnsSignals.dmarcPolicy,
    hasSpf: dnsSignals.hasSpf,
    mxRecords: dnsSignals.mxRecords,
    atsPlatform,
    isHiring: Boolean(atsPlatform || htmlSignals.keyPages.careers),
    hasLlmsTxt,
    domainAgeYears: rdap.domainAgeYears,
    registeredAt: rdap.registeredAt,
    registrar: rdap.registrar,
    techStackCount: techStack.length,
    techStack,
    publicEmails: htmlSignals.emails,
    socials: htmlSignals.socials,
    github,
    keyPages: htmlSignals.keyPages,
    scoringReasons: icp.scoringReasons,
    outboundHooks: icp.outboundHooks,
    coldEmailOpener: icp.coldEmailOpener,
    enrichedAt: new Date().toISOString(),
  };
}
