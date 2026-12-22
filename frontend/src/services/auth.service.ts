import api from "./api";

import type { LoginInput, LoginResponse } from "../types/auth.types";

import type { ApiResponse } from "../types/employee.types";

export const login = async (
  credentials: LoginInput,
): Promise<LoginResponse> => {
  const response = await api.post<ApiResponse<LoginResponse>>(
    "/auth/login",
    credentials,
  );

  return response.data.data;
};
