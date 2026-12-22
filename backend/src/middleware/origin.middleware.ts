import type { Request, Response, NextFunction } from "express";

export const requireTrustedOrigin = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const trustedOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:5173";

  if (req.get("Origin") !== trustedOrigin) {
    res.status(403).json({
      message: "Untrusted request origin",
    });
    return;
  }

  next();
};
