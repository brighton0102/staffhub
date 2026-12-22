import api from "./api";

import type { Department, DepartmentInput } from "../types/department.types";

import type { ApiResponse } from "../types/employee.types";

// GET
export const getDepartments = async (): Promise<Department[]> => {
  const response = await api.get<ApiResponse<Department[]>>("/departments");

  return response.data.data;
};

// POST
export const createDepartment = async (
  department: DepartmentInput,
): Promise<void> => {
  await api.post("/departments", department);
};

// PUT
export const updateDepartment = async (
  id: number,
  department: DepartmentInput,
): Promise<void> => {
  await api.put(`/departments/${id}`, department);
};

// DELETE
export const deleteDepartment = async (id: number): Promise<void> => {
  await api.delete(`/departments/${id}`);
};
