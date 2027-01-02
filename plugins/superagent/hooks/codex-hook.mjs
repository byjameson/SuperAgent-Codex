// SuperAgent for Codex — hook entrypoint wrapper.
// Runs the bundled Codex adapter hook with the same env as the MCP server (.mcp.json).
import { readFileSync } from "node:fs";
try {
  const cfg = JSON.parse(readFileSync(new URL("../.mcp.json", import.meta.url), "utf8"));
  const env = cfg?.mcpServers?.adaptive_memory?.env ?? cfg?.mcpServers?.superagent?.env;
  if (env && typeof env === "object") {
    for (const [key, value] of Object.entries(env)) {
      if (typeof value === "string") process.env[key] = value;
    }
  }
} catch {}
await import("../dist/adapters/codex/hook.js");
