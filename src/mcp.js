/**
 * Streamable HTTP + stdio MCP Server for LeadPulse x402 (4 read-only annotated tools).
 */

import { SERVICE_ID, SERVICE_NAME, SERVICE_VERSION } from "./config.js";
import { enrichCompanyDomain, probeDohDns, probeRdapAge } from "./enrichEngine.js";
import { assertSafePublicUrl } from "./ssrf.js";

const READONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
};

export const MCP_TOOLS = [
  {
    name: "enrich_company_domain",
    description:
      "Enrich any company domain with zero API keys: company metadata, 28-signature tech stack, ATS hiring platform, Google Workspace/M365 MX, DMARC risk, RDAP age, GitHub org velocity, and 3 cold-email hooks.",
    annotations: READONLY_ANNOTATIONS,
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["domain"],
      properties: {
        domain: { type: "string", description: "Target company domain or URL (e.g. linear.app)" },
      },
    },
  },
  {
    name: "detect_tech_stack_and_ats",
    description:
      "Probe a company homepage and headers to detect Next.js/Vercel/Cloudflare/Stripe/Paddle/PostHog/Intercom and active ATS hiring boards (Greenhouse/Lever/Ashby).",
    annotations: READONLY_ANNOTATIONS,
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["domain"],
      properties: {
        domain: { type: "string", description: "Target company domain or URL (e.g. supabase.com)" },
      },
    },
  },
  {
    name: "audit_email_dns_and_age",
    description:
      "Check MX email provider (Google Workspace vs M365), SPF/DMARC policy strictness, and IANA RDAP domain creation date/registrar for B2B lead qualification.",
    annotations: READONLY_ANNOTATIONS,
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["domain"],
      properties: {
        domain: { type: "string", description: "Target company domain (e.g. vercel.com)" },
      },
    },
  },
  {
    name: "build_outbound_prospect_brief",
    description:
      "Generate a sales-agent-ready B2B prospect brief with ICP score (A-F), estimated SaaS spend tier, and ready-to-send outbound opener based on live signals.",
    annotations: READONLY_ANNOTATIONS,
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["domain"],
      properties: {
        domain: { type: "string", description: "Target company domain (e.g. resend.com)" },
      },
    },
  },
];

export async function handleMcpRequest(body, deps = {}) {
  if (!body || typeof body !== "object") {
    return { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid JSON-RPC request" } };
  }

  const { id = null, method, params = {} } = body;
  const fetchFn = deps.fetchFn || fetch;
  const resolveDns = deps.resolveDns !== false;

  if (method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2025-03-26",
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: SERVICE_NAME, title: SERVICE_ID, version: SERVICE_VERSION },
      },
    };
  }

  if (method === "notifications/initialized" || method === "ping") {
    return { jsonrpc: "2.0", id, result: {} };
  }

  if (method === "tools/list") {
    return { jsonrpc: "2.0", id, result: { tools: MCP_TOOLS } };
  }

  if (method === "tools/call") {
    const toolName = params?.name;
    const args = params?.arguments || {};
    const domain = args.domain || args.url;

    try {
      let payload;
      if (toolName === "enrich_company_domain" || toolName === "build_outbound_prospect_brief") {
        payload = await enrichCompanyDomain(domain, { fetchFn, resolveDns });
      } else if (toolName === "detect_tech_stack_and_ats") {
        const res = await enrichCompanyDomain(domain, { fetchFn, resolveDns });
        payload = {
          domain: res.domain,
          companyName: res.companyName,
          techStackCount: res.techStackCount,
          techStack: res.techStack,
          atsPlatform: res.atsPlatform,
          isHiring: res.isHiring,
          keyPages: res.keyPages,
        };
      } else if (toolName === "audit_email_dns_and_age") {
        const parsed = await assertSafePublicUrl(domain, { resolveDns });
        const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
        const [dnsSignals, rdap] = await Promise.all([
          probeDohDns(host, fetchFn),
          probeRdapAge(host, fetchFn),
        ]);
        payload = { domain: host, ...dnsSignals, ...rdap };
      } else {
        return { jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown MCP tool: ${toolName}` } };
      }

      return {
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
          structuredContent: payload,
        },
      };
    } catch (err) {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          isError: true,
          content: [{ type: "text", text: `Error: ${err.message}` }],
        },
      };
    }
  }

  return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
}
