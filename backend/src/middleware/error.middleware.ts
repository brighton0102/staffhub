import type { Request, Response, NextFunction } from "express";

export const errorHandler = (
  error: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  if (res.headersSent) {
    next(error);
    return;
  }

  // CHECK FOR DATABASE ERRORS
  if (typeof error === "object" && error !== null && "code" in error) {
    // UNIQUE CONSTRAINT VIOLATION
    if (error.code === "23505") {
      res.status(409).json({
        message: "A record with these details already exists",
      });
      return;
    }

    // FOREIGN KEY CONSTRAINT VIOLATION
    if (error.code === "23503") {
      res.status(400).json({
        message: "Invalid related record",
      });
      return;
    }
  }

  // UNEXPECTED ERROR
  console.error("Unexpected backend error:", error);

  res.status(500).json({
    message: "Internal server error",
  });
};
