import type { Request, Response , NextFunction } from "express";
import {
  createRefreshSession,
  rotateRefreshSession,
  revokeRefreshSession,
} from "../services/refresh-token.service";
import bcrypt from "bcrypt";

import jwt from "jsonwebtoken";

import pool from "../config/db";
import type {
  User,
  RegisterInput,
  LoginInput,
  UserWithPassword,
  AuthTokenPayload,
} from "../types/auth.types";

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { fullName, email, password }: RegisterInput = req.body ?? {};

    // Validate registration details
    if (
      typeof fullName !== "string" ||
      !fullName.trim() ||
      fullName.trim().length > 100 ||
      typeof email !== "string" ||
      email.trim().length > 255 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof password !== "string" ||
      password.length < 15 ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      res.status(400).json({
        message: "Invalid registration details",
      });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check whether the account already exists
    const existingUser = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [normalizedEmail],
    );

    if (existingUser.rows.length > 0) {
      res.status(409).json({
        message: "Email already registered",
      });
      return;
    }

    // Hash the password
    const passwordHash = await bcrypt.hash(password, 12);

    // Save the new user
    const result = await pool.query<User>(
      `INSERT INTO users (
        full_name,
        email,
        password_hash
      )
      VALUES ($1, $2, $3)
      RETURNING
        id,
        full_name AS "fullName",
        email,
        role`,
      [fullName.trim(), normalizedEmail, passwordHash],
    );

    res.status(201).json({
      message: "User registered successfully",
      data: result.rows[0],
    });
  } catch (error) {
    // Handle duplicate emails, including concurrent requests
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      res.status(409).json({
        message: "Email already registered",
      });
      return;
    }

    console.error("Registration failed");

    res.status(500).json({
      message: "Failed to register user",
    });
  }
};

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password }: LoginInput = req.body ?? {};

    // 1. Validate credentials
    if (
      typeof email !== "string" ||
      !email.trim() ||
      email.trim().length > 255 ||
      typeof password !== "string" ||
      !password ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      res.status(400).json({
        message: "Invalid login details",
      });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    // 2. Find the user in PostgreSQL
    const result = await pool.query<UserWithPassword>(
      `SELECT
        id,
        full_name AS "fullName",
        email,
        password_hash AS "passwordHash",
        role
      FROM users
      WHERE email = $1`,
      [normalizedEmail],
    );

    const user = result.rows[0];

    // 3. Check if the user exists
    if (!user) {
      res.status(401).json({
        message: "Invalid email or password",
      });
      return;
    }

    // 4. Verify the password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      res.status(401).json({
        message: "Invalid email or password",
      });
      return;
    }

    // 5. Retrieve JWT secret
    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET is not configured");
    }

    // 6. Create the JWT payload
    const payload: AuthTokenPayload = {
      sub: String(user.id),
      role: user.role,
    };

    // 7. Generate the JWT
    const token = jwt.sign(payload, secret, {
      algorithm: "HS256",
      expiresIn: "1h",
    });

    //. Refresh Session
    const refreshSession = await createRefreshSession(user.id);

    res.cookie("refreshToken", refreshSession.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      expires: refreshSession.expiresAt,
      path: "/api/auth",
    });

  

    // 8. Return token and safe user information
    res.status(200).json({
      message: "Login successful",
      data: {
        token,
        user: {
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (error) {
    console.error("Login failed:", error);

    res.status(500).json({
      message: "Failed to log in",
    });
  }
};

// REFRESH ACCESS TOKEN
export const refresh = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
        const jwtSecret = process.env.JWT_SECRET;

        if (!jwtSecret) {
          throw new Error("JWT_SECRET is not configured");
        }

    const refreshToken = req.cookies.refreshToken;

    if (
      typeof refreshToken !== "string" ||
      !/^[a-f0-9]{64}$/.test(refreshToken)
    ) {
      res.status(401).json({
        message: "Missing or invalid refresh token",
      });
      return;
    }

    const session = await rotateRefreshSession(
      refreshToken,
    );

    if (!session) {
      res.status(401).json({
        message: "Invalid or expired refresh token",
      });
      return;
    }

    // GENERATE NEW ACCESS TOKEN
const token = jwt.sign(
  {
    sub: String(session.user.id),
    role: session.user.role,
  },
  jwtSecret,
  {
    expiresIn: "1h",
    algorithm: "HS256",
  },
);
    // REPLACE REFRESH TOKEN COOKIE
    res.cookie("refreshToken", session.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      expires: session.expiresAt,
      path: "/api/auth",
    });

    res.set("Cache-Control", "no-store");

    res.status(200).json({
      message: "Token refreshed successfully",
      data: {
        token,
      },
    });

  } catch (error) {
    next(error);
  }
};

// LOGOUT USER
export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const refreshToken = req.cookies.refreshToken;

    if (
      typeof refreshToken === "string" &&
      /^[a-f0-9]{64}$/.test(refreshToken)
    ) {
      await revokeRefreshSession(refreshToken);
    }

    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/api/auth",
    });

    res.status(200).json({
      message: "Logged out successfully",
    });

  } catch (error) {
    next(error);
  }
};