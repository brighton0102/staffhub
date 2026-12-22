import { describe, it, expect, vi, beforeEach } from "vitest";

import request from "supertest";
import express from "express";
import jwt from "jsonwebtoken";

import employeeRoutes from "../src/routes/employee.routes";

import { errorHandler } from "../src/middleware/error.middleware";

import * as employeeService from "../src/services/employee.service";

// TEST-ONLY JWT SECRET
const { testSecret } = vi.hoisted(() => {
  const testSecret = "staffhub-automated-testing-secret";

  process.env.JWT_SECRET = testSecret;

  return { testSecret };
});

// MOCK THE EMPLOYEE SERVICE
vi.mock("../src/services/employee.service", () => ({
  getEmployees: vi.fn(),
  getEmployeeById: vi.fn(),
  createEmployee: vi.fn(),
  updateEmployee: vi.fn(),
  deleteEmployee: vi.fn(),
  getPaginatedEmployees: vi.fn(),
  getDashboardStatistics: vi.fn(),
}));

// CREATE TEST EXPRESS APPLICATION
const app = express();

app.use(express.json());

app.use("/api/employees", employeeRoutes);

app.use(errorHandler);

// GENERATE ADMIN TOKEN
const adminToken = jwt.sign(
  {
    sub: "1",
    role: "admin",
  },
  testSecret,
  {
    expiresIn: "1h",
    algorithm: "HS256",
  },
);

// GENERATE REGULAR USER TOKEN
const userToken = jwt.sign(
  {
    sub: "2",
    role: "user",
  },
  testSecret,
  {
    expiresIn: "1h",
    algorithm: "HS256",
  },
);

describe("Employee API", () => {
  const validEmployee = {
    fullName: "John Moyo",
    email: "john@example.com",
    departmentId: 1,
    position: "Developer",
    salary: 1500,
  };

  const mockEmployee = {
    id: 1,
    ...validEmployee,
    department: "Engineering",
    isActive: true,
  };

  beforeEach(() => {
    vi.resetAllMocks();
  });

  // TEST 1: NO AUTHENTICATION
  it("rejects requests without an access token", async () => {
    const response = await request(app).get("/api/employees");

    expect(response.status).toBe(401);
  });

  // TEST 2: INVALID AUTHENTICATION
  it("rejects an invalid access token", async () => {
    const response = await request(app)
      .get("/api/employees")
      .set("Authorization", "Bearer invalid-token");

    expect(response.status).toBe(401);
  });

  // TEST 3: AUTHENTICATED REQUEST
  it("returns employees for an authenticated user", async () => {
    vi.mocked(employeeService.getPaginatedEmployees).mockResolvedValue({
      data: [mockEmployee],
      pagination: {
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1,
      },
    });

    const response = await request(app)
      .get("/api/employees")
      .set("Authorization", `Bearer ${userToken}`);

    console.log("Response status:", response.status);
    console.log("Response body:", response.body);

    expect(response.status).toBe(200);

    expect(response.body.data).toEqual([mockEmployee]);

    expect(response.body.pagination.total).toBe(1);
  });

  // TEST 4: REGULAR USER CANNOT CREATE EMPLOYEES
  it("prevents regular users from creating employees", async () => {
    const response = await request(app)
      .post("/api/employees")
      .set("Authorization", `Bearer ${userToken}`)
      .send(validEmployee);

    expect(response.status).toBe(403);

    expect(employeeService.createEmployee).not.toHaveBeenCalled();
  });

  // TEST 5: ADMIN CAN CREATE EMPLOYEES
  it("allows an administrator to create an employee", async () => {
    vi.mocked(employeeService.createEmployee).mockResolvedValue(mockEmployee);

    const response = await request(app)
      .post("/api/employees")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(validEmployee);

    expect(response.status).toBe(201);

    expect(response.body.data).toEqual(mockEmployee);
  });

  // TEST 6: VALIDATION
  it("rejects invalid employee information", async () => {
    const response = await request(app)
      .post("/api/employees")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ...validEmployee,
        salary: -500,
      });

    expect(response.status).toBe(400);

    expect(employeeService.createEmployee).not.toHaveBeenCalled();
  });

  // TEST 7: EMPLOYEE NOT FOUND
  it("returns 404 when employee does not exist", async () => {
    vi.mocked(employeeService.getEmployeeById).mockResolvedValue(undefined);

    const response = await request(app)
      .get("/api/employees/999")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(404);
  });


  // TEST 8: EXPIRED ACCESS TOKEN
  it("rejects an expired access token", async () => {
    const expiredToken = jwt.sign(
      {
        sub: "1",
        role: "admin",
      },
      testSecret,
      {
        expiresIn: -60,
        algorithm: "HS256",
      },
    );

    const response = await request(app)
      .get("/api/employees")
      .set("Authorization", `Bearer ${expiredToken}`);

    expect(response.status).toBe(401);
  });


});