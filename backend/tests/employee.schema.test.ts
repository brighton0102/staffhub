import { describe, it, expect } from "vitest";

import {
  createEmployeeSchema,
  updateEmployeeSchema,
} from "../src/schemas/employee.schema";

describe("Employee validation", () => {
  const validEmployee = {
    fullName: "John Moyo",
    email: "john@example.com",
    departmentId: 1,
    position: "Developer",
    salary: 1500,
  };

  // TEST 1
  it("accepts valid employee information", () => {
    const result = createEmployeeSchema.safeParse(validEmployee);

    expect(result.success).toBe(true);
  });

  // TEST 2
  it("rejects an invalid email address", () => {
    const result = createEmployeeSchema.safeParse({
      ...validEmployee,
      email: "invalid-email",
    });

    expect(result.success).toBe(false);
  });

  // TEST 3
  it("rejects a negative salary", () => {
    const result = createEmployeeSchema.safeParse({
      ...validEmployee,
      salary: -500,
    });

    expect(result.success).toBe(false);
  });

  // TEST 4
  it("rejects an empty employee name", () => {
    const result = createEmployeeSchema.safeParse({
      ...validEmployee,
      fullName: "",
    });

    expect(result.success).toBe(false);
  });

  // TEST 5
  it("rejects an invalid department ID", () => {
    const result = createEmployeeSchema.safeParse({
      ...validEmployee,
      departmentId: 0,
    });

    expect(result.success).toBe(false);
  });

  // TEST 6
  it("accepts valid employee update information", () => {
    const result = updateEmployeeSchema.safeParse({
      ...validEmployee,
      isActive: true,
    });

    expect(result.success).toBe(true);
  });

  // TEST 7
  it("rejects an invalid employee status", () => {
    const result = updateEmployeeSchema.safeParse({
      ...validEmployee,
      isActive: "yes",
    });

    expect(result.success).toBe(false);
  });
});
