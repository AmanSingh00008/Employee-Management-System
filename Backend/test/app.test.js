import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, test } from "node:test";

// Import the Express app directly; these HTTP tests never connect to MongoDB.
Object.assign(process.env, {
  NODE_ENV: "test",
  MONGODB_URI: "mongodb://127.0.0.1:27017/workforcehub_smoke",
  ACCESS_TOKEN_SECRET: "smoke-test-only-access-secret",
  REFRESH_TOKEN_SECRET: "smoke-test-only-refresh-secret",
  CORS_ORIGINS: "http://localhost:5173",
});

let server;
let baseUrl;

before(async () => {
  const { default: app } = await import("../src/app.js");
  server = app.listen(0, "127.0.0.1");
  await once(server, "listening");
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (server?.listening) {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});

test("health reports the test environment and sets a request ID", async () => {
  const response = await fetch(`${baseUrl}/api/v1/health`);
  assert.equal(response.status, 200);
  assert.ok(response.headers.get("x-request-id"));
  const body = await response.json();
  assert.equal(body.success, true);
  assert.equal(body.environment, "test");
});

test("development UI receives credentialed CORS preflight", async () => {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: "OPTIONS",
    headers: {
      Origin: "http://localhost:5173",
      "Access-Control-Request-Method": "POST",
      "Access-Control-Request-Headers": "content-type",
    },
  });
  assert.equal(response.status, 204);
  assert.equal(response.headers.get("access-control-allow-origin"), "http://localhost:5173");
  assert.equal(response.headers.get("access-control-allow-credentials"), "true");
});

test("leave requests require authentication", async () => {
  const response = await fetch(`${baseUrl}/api/v1/leave-requests`);
  assert.equal(response.status, 401);
  await response.json();
});

test("unknown API routes return a structured 404", async () => {
  const response = await fetch(`${baseUrl}/api/v1/no-such-route`);
  assert.equal(response.status, 404);
  const body = await response.json();
  assert.equal(body.success, false);
  assert.equal(body.code, "NOT_FOUND");
});
