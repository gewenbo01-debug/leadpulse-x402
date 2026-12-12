/**
 * Machine-readable discovery documents: x402, MCP, A2A Agent Card, OpenAPI, llms.txt, robots.txt & sitemap.xml.
 */

import {
  CANONICAL_URL,
  GUIDE_SLUGS,
  PAY_TO_ADDRESS,
  PRICING,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
} from "./config.js";
import { buildPaymentRequiredBody } from "./x402.js";

export function buildX402Discovery(baseUrl = CANONICAL_URL) {
  const paidChallenge = buildPaymentRequiredBody({
    amountAtomic: PRICING.dossierAtomic,
    resourceUrl: `${baseUrl}/api/prospect-dossier`,
    description:
      "Live B2B company enrichment, 28-signature tech stack & ATS hiring radar, DoH MX/DMARC, RDAP domain age, GitHub velocity & 3 tailored outbound hooks ($0.015 Base USDC).",
  });

  return {
    x402Version: 2,
    service: SERVICE_NAME,
    serviceId: SERVICE_ID,
    version: SERVICE_VERSION,
    payTo: PAY_TO_ADDRESS,
    network: "eip155:8453",
    resources: [
      `${baseUrl}/api/prospect-dossier`,
    ],
    endpoints: [
      { path: "/api/prospect-dossier", method: "GET", priceUsd: "0.015", amountAtomic: PRICING.dossierAtomic },
    ],
    freeEndpoints: ["/api/health", "/api/enrich", "/api/kit-manifest", "/mcp"],
    accepts: paidChallenge.accepts,
    extensions: paidChallenge.extensions,
    mcp: `${baseUrl}/mcp`,
    agentCard: `${baseUrl}/.well-known/agent-card.json`,
    openapi: `${baseUrl}/openapi.json`,
    llms: `${baseUrl}/llms.txt`,
  };
}

export function buildMcpDiscovery(baseUrl = CANONICAL_URL) {
  return {
    $schema: "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
    name: SERVICE_ID,
    title: SERVICE_NAME,
    version: SERVICE_VERSION,
    description:
      "Zero-API-key B2B company enrichment, 28-signature tech stack & ATS hiring detector, DoH MX/DMARC probe, RDAP domain age & outbound brief generator.",
    url: baseUrl,
    remotes: [
      {
        type: "streamable-http",
        url: `${baseUrl}/mcp`,
      },
    ],
  };
}

export function buildAgentCard(baseUrl = CANONICAL_URL) {
  return {
    name: SERVICE_NAME,
    description:
      "Autonomous B2B prospect & company enrichment agent. Probes live HTML/headers, 28 SaaS/billing/ATS stack signatures, Cloudflare DoH MX/SPF/DMARC, RDAP domain age, and GitHub org velocity, returning an ICP score and 3 tailored cold-email hooks.",
    url: `${baseUrl}/api/prospect-dossier`,
    version: SERVICE_VERSION,
    provider: {
      organization: "Psyverse",
      url: "https://psyverse.fun",
    },
    documentationUrl: `${baseUrl}/llms.txt`,
    capabilities: {
      streaming: false,
      pushNotifications: false,
    },
    defaultInputModes: ["application/json", "text/plain"],
    defaultOutputModes: ["application/json"],
    skills: [
      {
        id: "enrich-company-domain",
        name: "B2B Company Snapshot & Prospect Brief",
        description:
          "Enrich any company domain with live tech stack, ATS hiring board, email stack (Google Workspace vs M365), DMARC risk, RDAP age, public contacts, and outbound pitch hooks.",
        tags: ["b2b", "enrichment", "sales-agent", "tech-stack", "clearbit-alternative"],
        examples: ["linear.app", "supabase.com", "vercel.com"],
      },
    ],
    payment: {
      protocol: "x402",
      priceUsd: PRICING.dossierUsd,
      network: "eip155:8453",
      asset: "USDC",
      payTo: PAY_TO_ADDRESS,
    },
  };
}

export function buildOpenApiSpec(baseUrl = CANONICAL_URL) {
  return {
    openapi: "3.1.0",
    info: {
      title: `${SERVICE_NAME} API`,
      version: SERVICE_VERSION,
      description:
        "Zero-API-key B2B company enrichment, 28-signature tech stack & ATS hiring radar, Cloudflare DoH MX/DMARC, RDAP domain age, and outbound prospect brief API.",
      "x-guidance":
        "Use FREE GET /api/enrich?domain=linear.app first. Use PAID GET/POST /api/prospect-dossier ($0.015 Base USDC) via x402 for full B2B enrichment & 3 outbound hooks.",
      contact: {
        name: "Psyverse (gewenbo.eth)",
        url: "https://psyverse.fun/payment",
        email: "libertarianweb3@gmail.com",
      },
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/health": {
        get: {
          operationId: "healthCheck",
          summary: "Health check",
          security: [],
          responses: { 200: { description: "Service healthy", content: { "application/json": { schema: { type: "object" } } } } },
        },
      },
      "/api/enrich": {
        get: {
          operationId: "enrichDomainFree",
          summary: "Free live B2B domain enrichment & tech stack preview",
          security: [],
          parameters: [
            { name: "domain", in: "query", required: false, schema: { type: "string", default: "linear.app" } },
            { name: "url", in: "query", required: false, schema: { type: "string" } },
          ],
          responses: { 200: { description: "Enriched company snapshot JSON", content: { "application/json": { schema: { type: "object" } } } } },
        },
      },
      "/api/prospect-dossier": {
        get: {
          operationId: "prospectDossierGet",
          summary: "Paid x402 Full B2B Prospect Dossier + 3 Tailored Outbound Hooks ($0.015 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.015", currency: "USD" },
          },
          parameters: [{ name: "domain", in: "query", required: true, schema: { type: "string", default: "linear.app" } }],
          responses: {
            200: { description: "Complete company enrichment + outbound brief JSON", content: { "application/json": { schema: { type: "object" } } } },
            402: { description: "x402 Payment Required ($0.015 Base USDC)" },
          },
        },
        post: {
          operationId: "prospectDossierPost",
          summary: "Paid x402 Full B2B Prospect Dossier via JSON body ($0.015 Base USDC)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.015", currency: "USD" },
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["domain"],
                  properties: {
                    domain: { type: "string", default: "linear.app" },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "Complete company enrichment + outbound brief JSON", content: { "application/json": { schema: { type: "object" } } } },
            402: { description: "x402 Payment Required ($0.015 Base USDC)" },
          },
        },
      },
      "/mcp": {
        post: {
          operationId: "mcpRpc",
          summary: "Streamable HTTP MCP server endpoint",
          security: [],
          responses: { 200: { description: "JSON-RPC 2.0 MCP response", content: { "application/json": { schema: { type: "object" } } } } },
        },
      },
    },
  };
}

export function buildLlmsTxt(baseUrl = CANONICAL_URL) {
  return `# LeadPulse x402
> Zero-API-key B2B company enrichment, 28-signature tech stack & ATS hiring radar, Cloudflare DoH MX/DMARC, RDAP domain age & outbound brief engine.

- Portal: ${baseUrl}/
- Free Live Enrichment API: ${baseUrl}/api/enrich?domain=linear.app
- Paid x402 Prospect Dossier ($0.015 Base USDC, GET or POST): ${baseUrl}/api/prospect-dossier?domain=linear.app
- Remote MCP Endpoint: ${baseUrl}/mcp
- A2A Agent Card: ${baseUrl}/.well-known/agent-card.json
- x402 Discovery: ${baseUrl}/.well-known/x402.json
- OpenAPI Spec: ${baseUrl}/openapi.json
- Direct $29 LeadPulse B2B Enrichment & Outbound Kit (8 files): ${baseUrl}/#checkout
`;
}

export function buildRobotsTxt(baseUrl = CANONICAL_URL) {
  return `User-agent: *
Allow: /

User-agent: GPTBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
`;
}

export function buildSitemapXml(baseUrl = CANONICAL_URL) {
  const urls = [
    `${baseUrl}/`,
    `${baseUrl}/report`,
    ...GUIDE_SLUGS.map((g) => `${baseUrl}/guides/${g.slug}`),
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n")}
</urlset>
`;
}
