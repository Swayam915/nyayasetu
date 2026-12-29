const { test, describe, before, after } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const app = require("../src/app");

describe("NyayaSetu Backend Architecture & Smoke Tests", () => {
  let server;
  let baseUrl;

  before(async () => {
    await new Promise((resolve) => {
      server = http.createServer(app);
      server.listen(0, () => {
        const port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  test("Health check endpoint GET /health should return 200 status and ok message", async () => {
    const res = await fetch(`${baseUrl}/health`);
    const data = await res.json();

    assert.equal(res.status, 200);
    assert.equal(data.status, "ok");
    assert.ok(data.message.includes("running"));
  });

  test("Unknown routes should hit 404 handler with JSON message", async () => {
    const res = await fetch(`${baseUrl}/api/unknown-endpoint-xyz`);
    const data = await res.json();

    assert.equal(res.status, 404);
    assert.equal(data.success, false);
    assert.equal(data.message, "Route not found.");
  });

  test("Auth register validation rejects missing required fields with 400", async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Incomplete User" }),
    });
    const data = await res.json();

    assert.equal(res.status, 400);
    assert.equal(data.success, false);
    assert.ok(data.message.includes("Name, email, and password are required"));
  });

  test("Auth login validation rejects invalid role with 400", async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "test@example.com",
        password: "password123",
        role: "superhacker",
      }),
    });
    const data = await res.json();

    assert.equal(res.status, 400);
    assert.equal(data.success, false);
    assert.ok(data.message.includes("valid role"));
  });

  test("Query classification validation rejects queries under 10 chars with 400", async () => {
    const res = await fetch(`${baseUrl}/api/classify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: "short" }),
    });
    const data = await res.json();

    assert.equal(res.status, 400);
    assert.equal(data.success, false);
    assert.ok(data.message.includes("minimum 10 characters"));
  });

  test("Chat endpoint validation rejects invalid messages with 400", async () => {
    const res = await fetch(`${baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: "invalid-payload" }),
    });
    const data = await res.json();

    assert.equal(res.status, 400);
    assert.equal(data.success, false);
    assert.ok(data.message.includes("must be a non-empty array"));
  });

  test("Document upload validation rejects request without file with 400", async () => {
    const res = await fetch(`${baseUrl}/api/analyze-document`, {
      method: "POST",
    });
    const data = await res.json();

    assert.equal(res.status, 400);
    assert.equal(data.success, false);
    assert.ok(data.message.includes("No file uploaded"));
  });

  test("GET /api/queries rejects unauthenticated requests with 401", async () => {
    const res = await fetch(`${baseUrl}/api/queries`);
    const data = await res.json();

    assert.equal(res.status, 401);
    assert.equal(data.success, false);
  });

  test("POST /api/auth/register blocks public admin self-registration with 403", async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Unauthorized Admin",
        email: `unauth_admin_${Date.now()}@example.com`,
        password: "Password123!",
        role: "admin",
      }),
    });
    const data = await res.json();

    assert.equal(res.status, 403);
    assert.equal(data.success, false);
  });

  test("GET /api/queries/:id rejects unauthenticated requests with 401", async () => {
    const res = await fetch(`${baseUrl}/api/queries/507f1f77bcf86cd799439011`);
    const data = await res.json();

    assert.equal(res.status, 401);
    assert.equal(data.success, false);
  });

  test("PUT /api/query/:id rejects unauthenticated requests with 401", async () => {
    const res = await fetch(`${baseUrl}/api/query/Q123456`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "resolved" }),
    });
    const data = await res.json();

    assert.equal(res.status, 401);
    assert.equal(data.success, false);
  });

  test("POST /api/analyze-document rejects disguised non-PDF binary with 400", async () => {
    const form = new FormData();
    form.append(
      "document",
      new Blob(["MZ_NOT_A_REAL_PDF_EXECUTABLE_CONTENT"], { type: "application/pdf" }),
      "fake.pdf"
    );

    const res = await fetch(`${baseUrl}/api/analyze-document`, {
      method: "POST",
      body: form,
    });
    const data = await res.json();

    assert.equal(res.status, 400);
    assert.equal(data.success, false);
    assert.ok(data.message.includes("Invalid PDF file signature"));
  });
});
