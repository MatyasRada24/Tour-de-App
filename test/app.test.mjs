// Spustí sestavenou aplikaci nad dočasnou databází a ověří ji zvenku přes HTTP.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";

const dir = mkdtempSync(join(tmpdir(), "tda-test-"));
let server;
let base;

async function freePort() {
  const probe = createServer().listen(0);
  await new Promise((resolve) => probe.once("listening", resolve));
  const { port } = probe.address();
  await new Promise((resolve) => probe.close(resolve));
  return port;
}

async function startApp() {
  const port = await freePort();
  base = `http://localhost:${port}`;
  server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(port)], {
    env: { ...process.env, DATABASE_PATH: join(dir, "test.db") },
    stdio: ["ignore", "ignore", "inherit"],
  });

  for (let attempt = 0; attempt < 100; attempt++) {
    if (server.exitCode !== null) throw new Error("Server skončil. Proběhl npm run build?");
    if (await fetch(base).then((r) => r.ok, () => false)) return;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  throw new Error("Server se nespustil včas.");
}

async function stopApp() {
  if (!server || server.exitCode !== null) return;
  const exited = new Promise((resolve) => server.once("exit", resolve));
  server.kill();
  await exited;
}

const send = (method, path, body) =>
  fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

before(startApp);
after(async () => {
  await stopApp();
  rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
});

test("hlavní stránka obsahuje požadovaný text přímo v HTML", async () => {
  const response = await fetch(`${base}/`);
  assert.equal(response.status, 200);
  assert.match(await response.text(), /<h1>Think different Academy<\/h1>/);
});

test("health hlásí funkční databázi", async () => {
  const response = await fetch(`${base}/api/health`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: "ok", database: "ok" });
});

test("zastávku lze vytvořit, načíst, upravit a smazat", async () => {
  const created = await send("POST", "/api/stops", { name: "  Hlavní budova " });
  assert.equal(created.status, 201);
  const stop = await created.json();
  assert.equal(stop.name, "Hlavní budova");

  const path = `/api/stops/${stop.id}`;
  assert.deepEqual(await (await fetch(base + path)).json(), stop);
  assert.deepEqual(await (await fetch(`${base}/api/stops`)).json(), [stop]);

  const updated = await send("PUT", path, { name: "Knihovna" });
  assert.deepEqual(await updated.json(), { id: stop.id, name: "Knihovna" });

  assert.equal((await fetch(base + path, { method: "DELETE" })).status, 204);
  assert.equal((await fetch(base + path)).status, 404);
});

test("neplatná data vrátí 400 a neznámá zastávka 404", async () => {
  for (const body of [{}, { name: "  " }, { name: 5 }, { name: "x".repeat(101) }, "není json", "null"]) {
    assert.equal((await send("POST", "/api/stops", body)).status, 400);
  }
  assert.equal((await fetch(`${base}/api/stops/abc`)).status, 404);
  assert.equal((await send("PUT", "/api/stops/999", { name: "X" })).status, 404);
  assert.equal((await fetch(`${base}/api/stops/999`, { method: "DELETE" })).status, 404);
});

test("data přežijí restart aplikace", async () => {
  const stop = await (await send("POST", "/api/stops", { name: "Kolej" })).json();
  await stopApp();
  await startApp();
  assert.deepEqual(await (await fetch(`${base}/api/stops/${stop.id}`)).json(), stop);
});
