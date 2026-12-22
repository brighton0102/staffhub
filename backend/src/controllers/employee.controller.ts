import type { Request, Response, NextFunction } from "express";
import * as employeeService from "../services/employee.service";
import { employeeQuerySchema } from "../schemas/employee.schema";

import type {
  CreateEmployeeInput,
  UpdateEmployeeInput,
} from "../types/employee.types";

// Reusable SQL query
const employeeSelect = `
  SELECT
    e.id,
    e.full_name AS "fullName",
    e.email,
    d.name AS department,
    e.department_id AS "departmentId",
    e.position,
    e.salary::double precision AS salary,
    e.is_active AS "isActive"
  FROM employees AS e
  INNER JOIN departments AS d
    ON e.department_id = d.id
`;

// Validate IDs
const isValidId = (id: number): boolean => {
  return Number.isInteger(id) && id > 0 && id <= 2147483647;
};

// Validate employee details
const isValidEmployee = (data: CreateEmployeeInput): boolean => {
  return (
    typeof data.fullName === "string" &&
    data.fullName.trim().length > 0 &&
    data.fullName.trim().length <= 100 &&
    typeof data.email === "string" &&
    data.email.trim().length <= 255 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()) &&
    isValidId(data.departmentId) &&
    typeof data.position === "string" &&
    data.position.trim().length > 0 &&
    data.position.trim().length <= 100 &&
    typeof data.salary === "number" &&
    Number.isFinite(data.salary) &&
    data.salary >= 0 &&
    data.salary <= 99999999.99
  );
};

// Reusable error handler
const handleError = (error: unknown, res: Response): void => {
  if (typeof error === "object" && error !== null && "code" in error) {
    if (error.code === "23505") {
      res.status(409).json({
        message: "Employee email already exists",
      });
      return;
    }

    if (error.code === "23503") {
      res.status(400).json({
        message: "Invalid department",
      });
      return;
    }
  }

  console.error(error);

  res.status(500).json({
    message: "An unexpected server error occurred",
  });
};

// GET ALL EMPLOYEES
export const getEmployees = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    // VALIDATE QUERY PARAMETERS
    const result = employeeQuerySchema.safeParse(req.query);

    if (!result.success) {
      res.status(400).json({
        message: "Invalid query parameters",
        errors: result.error.issues,
      });
      return;
    }

    // RETRIEVE PAGINATED EMPLOYEES
    const employees =
      await employeeService.getPaginatedEmployees(
        result.data,
      );

    res.status(200).json({
      message: "Employees retrieved successfully",
      data: employees.data,
      pagination: employees.pagination,
    });
  } catch (error) {
    next(error);
  }
};
// GET EMPLOYEE BY ID
export const getEmployeeById = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const id = Number(req.params.id);

  if (!isValidId(id)) {
    res.status(400).json({
      message: "Invalid employee ID",
    });
    return;
  }

  try {
    const employee = await employeeService.getEmployeeById(id);

    if (!employee) {
      res.status(404).json({
        message: "Employee not found",
      });
      return;
    }

    res.status(200).json({
      message: "Employee retrieved successfully",
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};
// CREATE EMPLOYEE
export const createEmployee = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const data: CreateEmployeeInput = req.body;

    const employee = await employeeService.createEmployee(data);

    res.status(201).json({
      message: "Employee created successfully",
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};
// UPDATE EMPLOYEE
export const updateEmployee = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const id = Number(req.params.id);

  if (!isValidId(id)) {
    res.status(400).json({
      message: "Invalid employee ID",
    });
    return;
  }

  try {
    const data: UpdateEmployeeInput = req.body;

    const employee = await employeeService.updateEmployee(
      id,
      data,
    );

    if (!employee) {
      res.status(404).json({
        message: "Employee not found",
      });
      return;
    }

    res.status(200).json({
      message: "Employee updated successfully",
      data: employee,
    });
  } catch (error) {
    next(error);
  }
};
// DELETE EMPLOYEE
export const deleteEmployee = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const id = Number(req.params.id);

  if (!isValidId(id)) {
    res.status(400).json({
      message: "Invalid employee ID",
    });
    return;
  }

  try {
    const deleted = await employeeService.deleteEmployee(id);

    if (!deleted) {
      res.status(404).json({
        message: "Employee not found",
      });
      return;
    }

    res.status(200).json({
      message: "Employee deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// GET DASHBOARD STATISTICS
export const getDashboardStatistics = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const statistics =
      await employeeService.getDashboardStatistics();

    res.status(200).json({
      message: "Dashboard statistics retrieved successfully",
      data: statistics,
    });
  } catch (error) {
    next(error);
  }
};