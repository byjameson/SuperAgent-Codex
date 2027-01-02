#!/usr/bin/env node
/**
 * One-command installer for SuperAgent-Codex.
 * Usage: npx superagent-codex [--codex <path>]
 */
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

function runCommand(command, commandArgs) {
  const useCmd =
    process.platform === "win32" &&
    (/\.(cmd|bat)$/i.test(command) || (!/[\\/]/.test(command) && !/\.[A-Za-z0-9]+$/.test(command)));
  if (useCmd) {
    const env = { ...process.env, SUPERAGENT_INSTALL_CMD: command };
    const argRefs = commandArgs.map((arg, i) => {
      const key = `SUPERAGENT_INSTALL_ARG_${i}`;
      env[key] = arg;
      return `"%${key}%"`;
    });
    const line = `"%SUPERAGENT_INSTALL_CMD%"${argRefs.length ? " " + argRefs.join(" ") : ""}`;
    return spawnSync(process.env.ComSpec || "cmd.exe", ["/d", "/s", "/c", `"${line}"`], {
      stdio: "inherit",
      env,
      windowsVerbatimArguments: true,
    });
  }
  return spawnSync(command, commandArgs, { stdio: "inherit" });
}

const args = process.argv.slice(2);
if (args.includes("--help") || args.includes("-h")) {
  console.log("Usage: npx superagent-codex [--codex <path>]");
  console.log("Registers this package as a local Codex marketplace and installs superagent@superagent-marketplace.");
  process.exit(0);
}
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const idx = args.indexOf("--codex");
const codexBin = (idx >= 0 && args[idx + 1]) || process.env.CODEX_BIN || "codex";
const run = (cmdArgs) => {
  const r = runCommand(codexBin, cmdArgs);
  return r.status ?? 1;
};
if (run(["--version"]) !== 0) {
  console.error(`Could not run "${codexBin}". Install Codex CLI or pass --codex <path> / set CODEX_BIN.`);
  process.exit(1);
}
let code = run(["plugin", "marketplace", "add", root]);
if (code !== 0) process.exit(code);
code = run(["plugin", "add", "superagent@superagent-marketplace"]);
if (code !== 0) process.exit(code);
console.log("SuperAgent-Codex installed. Restart Codex and review/trust the plugin hooks.");
