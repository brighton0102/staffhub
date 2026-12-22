import { z } from "zod";

// CREATE EMPLOYEE SCHEMA
export const createEmployeeSchema = z.object({
  fullName: z.string().trim().min(1),

  email: z.string().trim().pipe(z.email()),

  departmentId: z.number().int().min(1).max(2147483647),

  position: z.string().trim().min(1),

  salary: z.number().min(0).max(99999999.99),
});

// UPDATE EMPLOYEE SCHEMA
export const updateEmployeeSchema = createEmployeeSchema.extend({
  isActive: z.boolean(),
});

export const employeeQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(1000000).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),

  search: z.string().trim().max(100).default(""),
});
