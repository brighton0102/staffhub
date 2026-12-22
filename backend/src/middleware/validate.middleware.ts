import type { Request, Response, NextFunction } from "express";

import type { ZodType } from "zod";

export const validate = (schema: ZodType) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        message: "Invalid request data",
        errors: result.error.issues,
      });
      return;
    }

    req.body = result.data;

    next();
  };
};
