export interface User {
  id: number;
  fullName: string;
  email: string;
  role: "admin" | "user";
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}
