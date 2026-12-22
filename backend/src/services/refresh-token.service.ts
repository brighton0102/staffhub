import { randomBytes, createHash } from "node:crypto";

import * as refreshTokenRepository from "../repositories/refresh-token.repository";

const REFRESH_TOKEN_LIFETIME = 7 * 24 * 60 * 60 * 1000;

// HASH REFRESH TOKEN
export const hashRefreshToken = (token: string): string => {
  return createHash("sha256").update(token).digest("hex");
};

// CREATE REFRESH SESSION
export const createRefreshSession = async (userId: number) => {
  const token = randomBytes(32).toString("hex");

  const tokenHash = hashRefreshToken(token);

  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_LIFETIME);

  await refreshTokenRepository.create(userId, tokenHash, expiresAt);

  return {
    token,
    expiresAt,
  };
};

// ROTATE REFRESH TOKEN
export const rotateRefreshSession = async (oldToken: string) => {
  const oldTokenHash = hashRefreshToken(oldToken);

  const newToken = randomBytes(32).toString("hex");

  const newTokenHash = hashRefreshToken(newToken);

  const session = await refreshTokenRepository.rotate(
    oldTokenHash,
    newTokenHash,
  );

  if (!session) {
    return null;
  }

  return {
    token: newToken,
    user: session.user,
    expiresAt: session.expiresAt,
  };
};

// REVOKE REFRESH SESSION
export const revokeRefreshSession = async (token: string): Promise<void> => {
  const tokenHash = hashRefreshToken(token);

  await refreshTokenRepository.revoke(tokenHash);
};
