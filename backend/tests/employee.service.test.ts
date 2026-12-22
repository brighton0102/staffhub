import { describe, it, expect, vi, beforeEach } from "vitest";

import * as employeeService from "../src/services/employee.service";

import * as employeeRepository from "../src/repositories/employee.repository";

import type { Employee } from "../src/types/employee.types";

// REPLACE REAL REPOSITORY WITH MOCK FUNCTIONS
vi.mock("../src/repositories/employee.repository", () => ({
  findAll: vi.fn(),
  findById: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
}));

describe("Employee Service", () => {
  const mockEmployee: Employee = {
    id: 1,
    fullName: "John Moyo",
    email: "john@example.com",
    departmentId: 1,
    department: "Engineering",
    position: "Developer",
    salary: 1500,
    isActive: true,
  };

  // RESET MOCKS BEFORE EACH TEST
  beforeEach(() => {
    vi.resetAllMocks();
  });

  // TEST 1: RETRIEVE EMPLOYEES
  it("returns all employees", async () => {
    vi.mocked(employeeRepository.findAll).mockResolvedValue([mockEmployee]);

    const result = await employeeService.getEmployees();

    expect(result).toEqual([mockEmployee]);

    expect(employeeRepository.findAll).toHaveBeenCalledTimes(1);
  });

  // TEST 2: RETRIEVE EMPLOYEE BY ID
  it("returns an employee by ID", async () => {
    vi.mocked(employeeRepository.findById).mockResolvedValue(mockEmployee);

    const result = await employeeService.getEmployeeById(1);

    expect(result).toEqual(mockEmployee);

    expect(employeeRepository.findById).toHaveBeenCalledWith(1);
  });

  // TEST 3: EMPLOYEE NOT FOUND
  it("returns undefined when employee does not exist", async () => {
    vi.mocked(employeeRepository.findById).mockResolvedValue(undefined);

    const result = await employeeService.getEmployeeById(999);

    expect(result).toBeUndefined();
  });

  // TEST 4: CREATE AND NORMALIZE EMPLOYEE
  it("normalizes employee data before saving", async () => {
    vi.mocked(employeeRepository.create).mockResolvedValue(mockEmployee);

    const result = await employeeService.createEmployee({
      fullName: "  John Moyo  ",
      email: "  JOHN@EXAMPLE.COM  ",
      departmentId: 1,
      position: "  Developer  ",
      salary: 1500,
    });

    expect(employeeRepository.create).toHaveBeenCalledWith({
      fullName: "John Moyo",
      email: "john@example.com",
      departmentId: 1,
      position: "Developer",
      salary: 1500,
    });

    expect(result).toEqual(mockEmployee);
  });

  // TEST 5: UPDATE EMPLOYEE
  it("updates an employee successfully", async () => {
    const updatedEmployee = {
      ...mockEmployee,
      salary: 2000,
    };

    vi.mocked(employeeRepository.update).mockResolvedValue(updatedEmployee);

    const result = await employeeService.updateEmployee(1, {
      fullName: "John Moyo",
      email: "john@example.com",
      departmentId: 1,
      position: "Developer",
      salary: 2000,
      isActive: true,
    });

    expect(result).toEqual(updatedEmployee);
  });

  // TEST 6: DELETE EMPLOYEE
  it("deletes an employee successfully", async () => {
    vi.mocked(employeeRepository.remove).mockResolvedValue(true);

    const result = await employeeService.deleteEmployee(1);

    expect(result).toBe(true);

    expect(employeeRepository.remove).toHaveBeenCalledWith(1);
  });

  // TEST 7: HANDLE DATABASE FAILURE
  it("propagates repository errors", async () => {
    vi.mocked(employeeRepository.findAll).mockRejectedValue(
      new Error("Database connection failed"),
    );

    await expect(employeeService.getEmployees()).rejects.toThrow(
      "Database connection failed",
    );
  });
});
