import type { Request, Response, NextFunction } from "express";

import jwt from "jsonwebtoken";

// Extend Express Request
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        role: "admin" | "user";
      };
    }
  }
}

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const authHeader = req.headers.authorization;

  // 1. Check whether a token was provided
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({
      message: "Authentication token required",
    });
    return;
  }

  // 2. Extract the token
  const token = authHeader.slice(7);

  // 3. Retrieve the JWT secret
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    res.status(500).json({
      message: "Authentication configuration error",
    });
    return;
  }

  try {
    // 4. Verify the token
    const decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    });

    // 5. Validate the token payload
    if (
      typeof decoded === "string" ||
      typeof decoded.sub !== "string" ||
      !/^[1-9]\d*$/.test(decoded.sub) ||
      typeof decoded.exp !== "number" ||
      (decoded.role !== "admin" && decoded.role !== "user")
    ) {
      res.status(401).json({
        message: "Invalid authentication token",
      });
      return;
    }

    const userId = Number(decoded.sub);

    if (!Number.isInteger(userId) || userId <= 0 || userId > 2147483647) {
      res.status(401).json({
        message: "Invalid authentication token",
      });
      return;
    }

    // 6. Attach authenticated user to the request
    req.user = {
      id: userId,
      role: decoded.role,
    };
  } catch (error) {
    res.status(401).json({
      message: "Invalid or expired token",
    });
    return;
  }

  // 7. Continue to the next controller
  next();
};
