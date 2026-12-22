import * as employeeRepository from "../repositories/employee.repository";

import type {
  Employee,
  CreateEmployeeInput,
  UpdateEmployeeInput,
  EmployeeQuery,
  PaginatedEmployees,
  DashboardStatistics,
} from "../types/employee.types";

// GET ALL EMPLOYEES
export const getEmployees = async (): Promise<Employee[]> => {
  return employeeRepository.findAll();
};

// GET EMPLOYEE BY ID
export const getEmployeeById = async (
  id: number,
): Promise<Employee | undefined> => {
  return employeeRepository.findById(id);
};

// CREATE EMPLOYEE
export const createEmployee = async (
  data: CreateEmployeeInput,
): Promise<Employee> => {
  const employeeData: CreateEmployeeInput = {
    fullName: data.fullName.trim(),
    email: data.email.trim().toLowerCase(),
    departmentId: data.departmentId,
    position: data.position.trim(),
    salary: data.salary,
  };

  return employeeRepository.create(employeeData);
};

// UPDATE EMPLOYEE
export const updateEmployee = async (
  id: number,
  data: UpdateEmployeeInput,
): Promise<Employee | undefined> => {
  const employeeData: UpdateEmployeeInput = {
    fullName: data.fullName.trim(),
    email: data.email.trim().toLowerCase(),
    departmentId: data.departmentId,
    position: data.position.trim(),
    salary: data.salary,
    isActive: data.isActive,
  };

  return employeeRepository.update(id, employeeData);
};

// DELETE EMPLOYEE
export const deleteEmployee = async (id: number): Promise<boolean> => {
  return employeeRepository.remove(id);
};

// GET PAGINATED EMPLOYEES
export const getPaginatedEmployees = async (
  query: EmployeeQuery,
): Promise<PaginatedEmployees> => {
  return employeeRepository.findPage(query);
};

// GET DASHBOARD STATISTICS
export const getDashboardStatistics =
  async (): Promise<DashboardStatistics> => {
    return employeeRepository.getStatistics();
  };