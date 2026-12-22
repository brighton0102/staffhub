export interface Employee {
  id: number;
  fullName: string;
  email: string;
  department: string;
  departmentId: number;
  position: string;
  salary: number;
  isActive: boolean;
}

export interface CreateEmployeeInput {
  fullName: string;
  email: string;
  departmentId: number;
  position: string;
  salary: number;
}

export interface UpdateEmployeeInput extends CreateEmployeeInput {
  isActive: boolean;
}

export interface EmployeeFormValues {
  fullName: string;
  email: string;
  departmentId: string;
  position: string;
  salary: string;
  isActive: boolean;
}

export interface ApiResponse<T> {
  message: string;
  data: T;
}

export interface EmployeeQuery {
  page: number;
  limit: number;
  search: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedEmployees {
  data: Employee[];
  pagination: Pagination;
}

export interface DepartmentStatistics {
  department: string;
  total: number;
}

export interface DashboardStatistics {
  totalEmployees: number;
  activeEmployees: number;
  inactiveEmployees: number;
  totalDepartments: number;
  totalSalary: number;
  averageSalary: number;
  employeesByDepartment: DepartmentStatistics[];
}