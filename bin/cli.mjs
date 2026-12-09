#!/usr/bin/env node
/**
 * LeadPulse x402 CLI & Local stdio MCP Server
 * Usage:
 *   npx -y github:gewenbo01-debug/leadpulse-x402 --stdio
 *   npx -y github:gewenbo01-debug/leadpulse-x402 --enrich linear.app
 *   npx -y github:gewenbo01-debug/leadpulse-x402 --batch domains.txt
 */

import fs from "node:fs";
import readline from "node:readline";
import { enrichCompanyDomain } from "../src/enrichEngine.js";
import { handleMcpRequest } from "../src/mcp.js";

const args = process.argv.slice(2);

if (args.includes("--stdio")) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const req = JSON.parse(trimmed);
      const resp = await handleMcpRequest(req);
      if (req.id !== undefined) process.stdout.write(JSON.stringify(resp) + "\n");
    } catch (err) {
      process.stdout.write(
        JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } }) + "\n"
      );
    }
  });
} else if (args[0] === "--enrich") {
  const target = args[1] || "linear.app";
  const res = await enrichCompanyDomain(target);
  console.log(JSON.stringify(res, null, 2));
} else if (args[0] === "--batch") {
  const filePath = args[1];
  if (!filePath || !fs.existsSync(filePath)) {
    console.error("Provide a valid file path with one domain per line.");
    process.exit(1);
  }
  const domains = fs
    .readFileSync(filePath, "utf8")
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  for (const d of domains) {
    try {
      const r = await enrichCompanyDomain(d);
      console.log(
        JSON.stringify({
          domain: r.domain,
          companyName: r.companyName,
          icpScore: r.icpScore,
          emailProvider: r.emailProvider,
          atsPlatform: r.atsPlatform,
          techStackCount: r.techStackCount,
        })
      );
    } catch (err) {
      console.log(JSON.stringify({ domain: d, error: err.message }));
    }
  }
} else {
  console.log(`LeadPulse x402 CLI
  --stdio            Run as stdio MCP server (4 tools)
  --enrich <domain>  Enrich a single company domain live
  --batch <file>     Enrich domains listed one per line`);
}
