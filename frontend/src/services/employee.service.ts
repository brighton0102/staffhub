import api from "./api";

import type {
  Employee,
  ApiResponse,
  CreateEmployeeInput,
  UpdateEmployeeInput,
  EmployeeQuery,
  PaginatedEmployees,
  DashboardStatistics,
} from "../types/employee.types";

export const getEmployees = async (): Promise<Employee[]> => {
  const response = await api.get<ApiResponse<Employee[]>>("/employees");

  return response.data.data;
};

export const createEmployee = async (
  employee: CreateEmployeeInput,
): Promise<Employee> => {
  const response = await api.post<ApiResponse<Employee>>(
    "/employees",
    employee,
  );

  return response.data.data;
};

export const getEmployeeById = async (id: number): Promise<Employee> => {
  const response = await api.get<ApiResponse<Employee>>(`/employees/${id}`);

  return response.data.data;
};

export const updateEmployee = async (
  id: number,
  employee: UpdateEmployeeInput,
): Promise<Employee> => {
  const response = await api.put<ApiResponse<Employee>>(
    `/employees/${id}`,
    employee,
  );

  return response.data.data;
};

export const deleteEmployee = async (id: number): Promise<void> => {
  await api.delete(`/employees/${id}`);
};

export const getPaginatedEmployees = async (
  query: EmployeeQuery,
): Promise<PaginatedEmployees> => {
  const response = await api.get<PaginatedEmployees>("/employees", {
    params: query,
  });

  return response.data;
};

// GET DASHBOARD STATISTICS
export const getDashboardStatistics =
  async (): Promise<DashboardStatistics> => {
    const response = await api.get<{
      message: string;
      data: DashboardStatistics;
    }>("/employees/stats");

    return response.data.data;
  };
