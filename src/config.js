export const PORT = Number(process.env.PORT || 3000);
export const SERVICE_ID = "io.github.gewenbo01-debug/leadpulse-x402";
export const SERVICE_NAME = "LeadPulse x402";
export const SERVICE_VERSION = "1.0.0";
export const CANONICAL_URL = "https://leadpulse.psyverse.fun";
export const GITHUB_REPO_URL = "https://github.com/gewenbo01-debug/leadpulse-x402";
export const GLAMA_CONNECTOR_URL = "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/leadpulse-x402";

export const PAY_TO_ADDRESS = "0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C";
export const ENS_NAME = "gewenbo.eth";
export const BASE_USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const FACILITATOR_URL = process.env.X402_FACILITATOR_URL || "https://facilitator.payai.network";

export const PAYMENT_PORTAL = "https://psyverse.fun/payment";
export const PAYPAL_KIT_URL = "https://paypal.me/gewenbo888/29";

export const LICENSE_SIGNING_SECRET =
  process.env.LICENSE_SIGNING_SECRET || "leadpulse-x402-v1-hmac-signing-key-gewenbo";

export const PRICING = {
  dossierUsd: 0.015,
  dossierAtomic: "15000", // $0.015 USDC (6 decimals) on Base
  kitUsd: 29,
};

export const EVM_PAYMENT_CHAINS = {
  base: {
    id: "base",
    chainId: 8453,
    name: "Base Mainnet",
    rpc: process.env.BASE_RPC_URL || "https://mainnet.base.org",
    tokens: {
      USDC: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
    },
    decimals: 6,
    explorer: "https://basescan.org/tx/",
  },
  arbitrum: {
    id: "arbitrum",
    chainId: 42161,
    name: "Arbitrum One",
    rpc: process.env.ARBITRUM_RPC_URL || "https://arb1.arbitrum.io/rpc",
    tokens: {
      USDC: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
      USDT: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
    },
    decimals: 6,
    explorer: "https://arbiscan.io/tx/",
  },
  polygon: {
    id: "polygon",
    chainId: 137,
    name: "Polygon PoS",
    rpc: process.env.POLYGON_RPC_URL || "https://polygon-bor-rpc.publicnode.com",
    tokens: {
      USDC: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
      USDT: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F",
    },
    decimals: 6,
    explorer: "https://polygonscan.com/tx/",
  },
  ethereum: {
    id: "ethereum",
    chainId: 1,
    name: "Ethereum Mainnet",
    rpc: process.env.ETH_RPC_URL || "https://ethereum-rpc.publicnode.com",
    tokens: {
      USDC: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      USDT: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
    },
    decimals: 6,
    explorer: "https://etherscan.io/tx/",
  },
  optimism: {
    id: "optimism",
    chainId: 10,
    name: "Optimism",
    rpc: process.env.OPTIMISM_RPC_URL || "https://mainnet.optimism.io",
    tokens: {
      USDC: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85",
      USDT: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58",
    },
    decimals: 6,
    explorer: "https://optimistic.etherscan.io/tx/",
  },
};

export const GUIDE_SLUGS = [
  {
    slug: "b2b-company-enrichment-without-clearbit",
    title: "B2B Company Enrichment Without Clearbit: Live HTTP, DoH MX & RDAP Signals",
    description:
      "How to extract company stack, ATS hiring signals, email providers, and domain age directly from public DNS, RDAP, and HTML headers with zero API keys.",
    keywords: ["Clearbit alternative", "B2B domain enrichment", "zero API key company lookup"],
    faqs: [
      {
        q: "Can you enrich B2B SaaS domains reliably without Clearbit or Apollo credits?",
        a: "Yes. Public HTTP headers, HTML script signatures, Cloudflare DoH MX/DMARC records, and IANA RDAP reveal hosting, billing, ATS hiring platforms, email stack, and domain age in under 1.5 seconds.",
      },
      {
        q: "Why does LeadPulse check MX and DMARC records during lead enrichment?",
        a: "MX records distinguish Google Workspace vs Microsoft 365 buyers, while weak DMARC (p=none) or missing SPF gives outbound reps and AI sales agents a concrete deliverability pain hook.",
      },
    ],
  },
  {
    slug: "clearbit-apollo-free-alternatives-2026",
    title: "Clearbit & Apollo Pricing Breakdown: $349/mo Seat Tax vs $0.015 Per-Call x402",
    description:
      "Unit economics of Clearbit/HubSpot Breeze, Apollo, and Clay vs deterministic per-call x402 domain enrichment for indie founders and AI sales agents.",
    keywords: ["Apollo vs Clay cost", "pay per call enrichment", "x402 sales agent API"],
    faqs: [
      {
        q: "How much does an AI sales agent save using per-call enrichment instead of SaaS seats?",
        a: "Instead of paying $99 to $349/month per seat for stale cached rows, enriching 500 live target domains at $0.015 USDC per call costs $7.50 total with zero subscription lock-in.",
      },
      {
        q: "What makes live HTTP+DNS enrichment fresher than static B2B databases?",
        a: "Static databases lag 3-9 months behind pricing page launches, Stripe-to-Paddle migrations, or new Ashby/Greenhouse job boards; live probes inspect current production headers.",
      },
    ],
  },
  {
    slug: "detect-saas-tech-stack-from-headers",
    title: "How to Detect 28 SaaS Tech Stack, Billing & ATS Signals from Public Domains",
    description:
      "Deterministic signature rules for Next.js, Vercel, Cloudflare, Stripe, Paddle, PostHog, Intercom, Greenhouse, Lever, and Ashby without headless browsers.",
    keywords: ["detect tech stack", "SaaS stack fingerprint", "ATS hiring signal scraper"],
    faqs: [
      {
        q: "How do you detect whether a company is actively hiring without LinkedIn scraping?",
        a: "Parse homepage and /careers links for Greenhouse, Lever, Ashby, Workable, Rippling, or SmartRecruiters board URLs—zero login walls and zero anti-bot scraping.",
      },
      {
        q: "Can HTTP headers alone identify Vercel, Cloudflare, and Fastly infrastructure?",
        a: "Yes. Response headers such as x-vercel-id, cf-ray, x-amz-cf-id, and x-served-by expose edge hosting with near-zero false positives.",
      },
    ],
  },
  {
    slug: "cold-email-personalization-signals",
    title: "3 High-Converting Cold Email Signals: ATS Hiring, Billing Rail & DMARC Gaps",
    description:
      "Turn raw technical domain signals into concrete outbound openers that avoid generic AI slop and double B2B reply rates.",
    keywords: ["cold email signals", "B2B outbound personalization", "AI SDR signals"],
    faqs: [
      {
        q: "Why do stack-based outbound openers outperform generic AI personalization?",
        a: "Referencing a verifiable fact—like a live Stripe checkout, Ashby hiring link, or DMARC p=none policy—proves real research in the first two sentences.",
      },
      {
        q: "What domain age signals indicate low-intent or risky B2B prospects?",
        a: "RDAP creation dates under 90 days paired with missing pricing/docs links and free webmail MX typically indicate pre-revenue or disposable test domains.",
      },
    ],
  },
  {
    slug: "x402-sales-agent-enrichment-api",
    title: "Building an x402 Sales-Agent Enrichment Endpoint with Base USDC & MCP",
    description:
      "How autonomous SDR agents discover Company Snapshot & Prospect Brief tools via MCP, A2A Agent Card, and HTTP 402 EIP-3009 USDC micropayments.",
    keywords: ["x402 sales agent", "MCP company enrichment", "A2A agent card"],
    faqs: [
      {
        q: "How do AI agents discover LeadPulse x402 automatically?",
        a: "LeadPulse publishes /.well-known/agent-card.json, /.well-known/mcp.json, /.well-known/x402.json, /openapi.json, and /llms.txt alongside Streamable HTTP /mcp.",
      },
      {
        q: "Does LeadPulse accept both GET and POST on its paid x402 endpoint?",
        a: "Yes. /api/prospect-dossier accepts both GET ?domain=... and POST JSON { domain } and complies with x402 v2+v1 exact EIP-3009 USDC on Base mainnet.",
      },
    ],
  },
];
