// Offline compatibility test. Install tests/stock dependencies in a temporary directory first.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import http from "node:http";
import https from "node:https";
import net from "node:net";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const deps = process.env.PI_REFERENCE_DEPS;
assert.ok(deps && path.isAbsolute(deps), "Set PI_REFERENCE_DEPS to an absolute temporary dependency directory");
const backgroundPath = process.env.PI_REFERENCE_BACKGROUND;
const titlesPath = process.env.PI_REFERENCE_TITLES;
const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "pi-reference-test-"));
const previousCwd = process.cwd();
for (const name of ["home", "agent", "work"]) fs.mkdirSync(path.join(scratch, name));
process.env.HOME = path.join(scratch, "home");
process.env.PI_CODING_AGENT_DIR = path.join(scratch, "agent");
process.env.PI_CODING_AGENT_SESSION_DIR = path.join(scratch, "sessions");
process.env.XDG_CONFIG_HOME = path.join(scratch, "home", ".config");
process.env.PI_OFFLINE = "1";
process.env.PI_TELEMETRY = "0";
process.chdir(path.join(scratch, "work"));
let networkAttempts = 0;
const denyNetwork = () => {
  networkAttempts++;
  throw new Error("Network requests are forbidden during reference validation");
};
globalThis.fetch = denyNetwork;
http.request = http.get = https.request = https.get = denyNetwork;
net.Socket.prototype.connect = denyNetwork;
const report = { checks: [], networkAttempts: 0 };
const check = (name) => report.checks.push(name);
const at = (relative) => path.join(deps, "node_modules", relative);
const load = (relative) => import(pathToFileURL(at(relative)).href);
let bg;
let emit;
try {
  const piPackage = "@earendil-works/pi-coding-agent";
  assert.equal(JSON.parse(fs.readFileSync(at(`${piPackage}/package.json`))).version, "0.84.4");
  assert.equal(JSON.parse(fs.readFileSync(at("@tintinweb/pi-subagents/package.json"))).version, "0.19.0");
  assert.equal(JSON.parse(fs.readFileSync(at("pi-ask-user/package.json"))).version, "0.15.0");
  const agentDir = path.join(process.env.PI_CODING_AGENT_DIR, "agents");
  fs.mkdirSync(agentDir);
  for (const group of ["core", "optional"]) {
    const sourceDir = path.join(repo, "examples/agents", group);
    for (const name of fs.readdirSync(sourceDir).filter((file) => file.endsWith(".md"))) {
      const source = fs.readFileSync(path.join(sourceDir, name), "utf8");
      assert.doesNotMatch(source, /^model:/m);
      fs.writeFileSync(path.join(agentDir, name), source);
    }
  }
  assert.equal(fs.readdirSync(agentDir).length, 5);
  const pi = await load(`${piPackage}/dist/index.js`);
  for (const symbol of ["defineTool", "withFileMutationQueue"]) assert.equal(typeof pi[symbol], "function");
  const { loadExtensions } = await load(`${piPackage}/dist/core/extensions/loader.js`);
  const entries = [
    at("@tintinweb/pi-subagents/src/index.ts"),
    at("pi-ask-user/index.ts"),
    path.join(repo, "examples/extensions/exa-search/index.ts"),
  ];
  if (backgroundPath) entries.push(path.resolve(backgroundPath));
  if (titlesPath) entries.push(path.resolve(titlesPath));
  const loaded = await loadExtensions(entries, process.cwd());
  assert.deepEqual(loaded.errors, []);
  const tools = loaded.extensions.flatMap((extension) => [...extension.tools.keys()]);
  for (const tool of ["Agent", "SubagentWorkflow", "ask_user", "exa_search"]) assert.ok(tools.includes(tool));
  const subagents = loaded.extensions.find((extension) => extension.tools.has("Agent"));
  for (const name of ["Explore", "general-purpose", "critic", "workhorse", "visual-expert"]) {
    assert.ok(subagents.tools.get("Agent").definition.description.includes(name));
  }
  check("Stock extension loading, five model-inheriting agent definitions, and core tool registration");
  if (titlesPath) {
    const titles = loaded.extensions.find((extension) => extension.path === path.resolve(titlesPath));
    assert.ok(titles.commands.has("rename-session"));
    check("Optional upstream title command registration (no title generation)");
  }

  delete process.env.EXA_API_KEY;
  const exa = loaded.extensions.find((extension) => extension.tools.has("exa_search"));
  await assert.rejects(
    exa.tools.get("exa_search").definition.execute("reference-test", { query: "test" }),
    /EXA_API_KEY is not set/,
  );
  check("Exa rejects missing credentials before any network request");

  const skills = pi.loadSkillsFromDir({ dir: path.join(repo, "examples/skills"), source: "reference-test" });
  assert.deepEqual(skills.diagnostics, []);
  assert.equal(skills.skills.length, 15);
  assert.equal(skills.skills.find((skill) => skill.name === "grill-me").disableModelInvocation, true);
  check("15 skill definitions load; grill-me stays user-invoked");

  const { loadPromptTemplates, expandPromptTemplate } = await load(`${piPackage}/dist/core/prompt-templates.js`);
  const prompts = loadPromptTemplates({
    cwd: process.cwd(), agentDir: process.env.PI_CODING_AGENT_DIR,
    promptPaths: [path.join(repo, "examples/prompts")], includeDefaults: false,
  });
  assert.equal(prompts.length, 3);
  const defaultPrompt = expandPromptTemplate("/dev-manager", prompts);
  assert.ok(defaultPrompt.includes("Goal:\n\nthe current task"));
  const explicitPrompt = expandPromptTemplate("/dev-manager implement the demo", prompts);
  assert.ok(explicitPrompt.includes("Goal:\n\nimplement the demo"));
  assert.ok(!explicitPrompt.includes("${@"));
  check("Three prompt templates load; dev-manager default and multiword arguments expand");

  const { loadThemeFromPath } = await load(`${piPackage}/dist/modes/interactive/theme/theme.js`);
  const themes = fs.readdirSync(path.join(repo, "examples/themes")).filter((name) => name.endsWith(".json"));
  assert.equal(themes.length, 4);
  for (const name of themes) loadThemeFromPath(path.join(repo, "examples/themes", name), "truecolor");
  check("Four Catppuccin themes parse with stock Pi");

  if (backgroundPath) {
    bg = loaded.extensions.find((extension) => extension.path === path.resolve(backgroundPath));
    for (const tool of ["bg_start", "bg_status", "bg_list", "bg_kill"]) assert.ok(bg.tools.has(tool));
    const messages = [];
    loaded.runtime.sendMessage = (...args) => messages.push(args);
    const ctx = { cwd: process.cwd(), hasUI: false, mode: "print", isIdle: () => true };
    emit = async (name) => {
      for (const handler of bg.handlers.get(name) ?? []) await handler({ type: name }, ctx);
    };
    const execute = (name, args) => bg.tools.get(name).definition.execute("reference-test", args, undefined, undefined, ctx);
    await emit("session_start");
    const event = { type: "tool_call", toolName: "bash", input: { command: "printf safe" } };
    for (const handler of bg.handlers.get("tool_call") ?? []) await handler(event, ctx);
    assert.equal(event.input.timeout, 1800);
    let blocked;
    for (const handler of bg.handlers.get("tool_call") ?? []) {
      blocked = await handler({ type: "tool_call", toolName: "bash", input: { command: "printf safe", timeout: 1801 } }, ctx);
    }
    assert.equal(blocked.block, true);
    const started = await execute("bg_start", { command: "printf 'reference-test-ok\\n'", title: "reference test", working_dir: ctx.cwd });
    let status;
    for (let attempt = 0; attempt < 100; attempt++) {
      await new Promise((resolve) => setTimeout(resolve, 20));
      status = await execute("bg_status", { id: started.details.id });
      if (status.details.status !== "running") break;
    }
    assert.equal(status.details.exitCode, 0);
    assert.match(status.content.map((item) => item.text ?? "").join("\n"), /reference-test-ok/);
    await emit("agent_settled");
    assert.equal(messages.length, 1);
    const running = await execute("bg_start", { command: "sleep 30", title: "cancellation test", working_dir: ctx.cwd });
    await execute("bg_kill", { ids: [running.details.id] });
    const stopped = await execute("bg_status", { id: running.details.id });
    assert.equal(stopped.details.status, "killed");
    check("Optional external background source: timeout hooks, printf, status, completion delivery, cancellation");
  }
  assert.equal(networkAttempts, 0);
  report.networkAttempts = networkAttempts;
  console.log(JSON.stringify(report, null, 2));
} finally {
  try { if (bg && emit) await emit("session_shutdown"); }
  finally {
    process.chdir(previousCwd);
    fs.rmSync(scratch, { recursive: true, force: true });
  }
}
