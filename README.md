# LeadPulse x402 · Zero-API-Key B2B Enrichment & Clearbit Alternative

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-gewenbo01-debug-leadpulse-x402-607ce760/badge.svg)](https://www.tensorblock.co/mcp/servers/github-gewenbo01-debug-leadpulse-x402-607ce760)

Enrich any company domain live in `<1.5s` without Clearbit or Apollo seat taxes: extracts company metadata, 28 production tech/billing/ATS hiring signatures, Cloudflare DoH MX/SPF/DMARC, IANA RDAP domain age, GitHub org velocity, ICP score, and 3 concrete cold-email hooks.

## Links

- **Live Portal:** [leadpulse.psyverse.fun](https://leadpulse.psyverse.fun)
- **Glama MCP Connector:** [glama.ai/mcp/connectors/io.github.gewenbo01-debug/leadpulse-x402](https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/leadpulse-x402)
- **GitHub:** [github.com/gewenbo01-debug/leadpulse-x402](https://github.com/gewenbo01-debug/leadpulse-x402)
- **All-21-Kit Bundle:** [sovereign-ai.psyverse.fun](https://sovereign-ai.psyverse.fun)

## Quick Start (CLI & Local MCP)

```bash
npx -y github:gewenbo01-debug/leadpulse-x402 --enrich linear.app
npx -y github:gewenbo01-debug/leadpulse-x402 --stdio
```

## Endpoints

- `GET /api/enrich?domain=linear.app` — Free live enrichment probe
- `GET|POST /api/prospect-dossier?domain=linear.app` — `$0.015` Base USDC x402 endpoint
- `POST /mcp` — Streamable HTTP MCP server (`4` read-only annotated tools)
- `GET /.well-known/agent-card.json` — A2A Agent Card
- `GET /report?domain=linear.app` & `GET /badge.svg?domain=linear.app` — Shareable SSR report & README badge

## About

Part of the [Psyverse](https://psyverse.fun) portfolio by [Gewenbo](https://psyverse.fun).
