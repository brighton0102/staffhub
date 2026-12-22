import { describe, it, expect, vi, beforeEach } from "vitest";

import request from "supertest";
import express from "express";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";

import authRoutes from "../src/routes/auth.routes";

import { errorHandler } from "../src/middleware/error.middleware";

import * as refreshTokenService from "../src/services/refresh-token.service";

// TEST CONFIGURATION
const { testSecret, queryMock } = vi.hoisted(() => {
  const testSecret = "staffhub-auth-test-secret";

  process.env.JWT_SECRET = testSecret;

  process.env.FRONTEND_ORIGIN = "http://localhost:5173";

  return {
    testSecret,
    queryMock: vi.fn(),
  };
});

// MOCK DATABASE CONNECTION
vi.mock("../src/config/db", () => {
  const pool = {
    query: queryMock,
  };

  return {
    default: pool,
    pool,
  };
});

// MOCK REFRESH TOKEN SERVICE
vi.mock("../src/services/refresh-token.service", () => ({
  createRefreshSession: vi.fn(),
  rotateRefreshSession: vi.fn(),
  revokeRefreshSession: vi.fn(),
  hashRefreshToken: vi.fn(),
}));

// CREATE TEST EXPRESS APPLICATION
const app = express();

app.use(express.json());

app.use(cookieParser());

app.use("/api/auth", authRoutes);

app.use(errorHandler);

// SIMULATED REFRESH TOKENS
const oldRefreshToken = "a".repeat(64);

const newRefreshToken = "b".repeat(64);

const trustedOrigin = "http://localhost:5173";

describe("Authentication API", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  // TEST 1: INVALID LOGIN
  it("rejects incorrect login credentials", async () => {
    queryMock.mockResolvedValue({
      rows: [],
      rowCount: 0,
    });

    const response = await request(app)
      .post("/api/auth/login")
      .set("Origin", trustedOrigin)
      .send({
        email: "unknown@example.com",
        password: "IncorrectPassword123!",
      });

    expect(response.status).toBe(401);
  });

  // TEST 2: MISSING REFRESH TOKEN
  it("rejects requests without a refresh token", async () => {
    const response = await request(app)
      .post("/api/auth/refresh")
      .set("Origin", trustedOrigin);

    expect(response.status).toBe(401);

    expect(refreshTokenService.rotateRefreshSession).not.toHaveBeenCalled();
  });

  // TEST 3: VALID REFRESH TOKEN
  it("issues a new access token", async () => {
    vi.mocked(refreshTokenService.rotateRefreshSession).mockResolvedValue({
      token: newRefreshToken,
      user: {
        id: 1,
        role: "admin",
      },
      expiresAt: new Date(Date.now() + 86400000),
    });

    const response = await request(app)
      .post("/api/auth/refresh")
      .set("Origin", trustedOrigin)
      .set("Cookie", `refreshToken=${oldRefreshToken}`);

    expect(response.status).toBe(200);

    expect(response.body.data.token).toBeDefined();

    const decoded = jwt.verify(response.body.data.token, testSecret, {
      algorithms: ["HS256"],
    });

    expect(decoded).toMatchObject({
      sub: "1",
      role: "admin",
    });

    expect(String(response.headers["set-cookie"])).toContain(
      `refreshToken=${newRefreshToken}`,
    );

    expect(String(response.headers["set-cookie"])).toContain("HttpOnly");
  });

  // TEST 4: REVOKED OR EXPIRED REFRESH TOKEN
  it("rejects an invalid refresh session", async () => {
    vi.mocked(refreshTokenService.rotateRefreshSession).mockResolvedValue(null);

    const response = await request(app)
      .post("/api/auth/refresh")
      .set("Origin", trustedOrigin)
      .set("Cookie", `refreshToken=${oldRefreshToken}`);

    expect(response.status).toBe(401);
  });

  // TEST 5: UNTRUSTED ORIGIN
  it("rejects requests from an untrusted origin", async () => {
    const response = await request(app)
      .post("/api/auth/refresh")
      .set("Origin", "https://untrusted.example.com")
      .set("Cookie", `refreshToken=${oldRefreshToken}`);

    expect(response.status).toBe(403);

    expect(refreshTokenService.rotateRefreshSession).not.toHaveBeenCalled();
  });

  // TEST 6: LOGOUT
  it("revokes the refresh session during logout", async () => {
    vi.mocked(refreshTokenService.revokeRefreshSession).mockResolvedValue(
      undefined,
    );

    const response = await request(app)
      .post("/api/auth/logout")
      .set("Origin", trustedOrigin)
      .set("Cookie", `refreshToken=${oldRefreshToken}`);

    expect(response.status).toBe(200);

    expect(refreshTokenService.revokeRefreshSession).toHaveBeenCalledWith(
      oldRefreshToken,
    );

    expect(String(response.headers["set-cookie"])).toContain("refreshToken=;");
  });
});
