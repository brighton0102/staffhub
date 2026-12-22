export interface User {
  id: number;
  fullName: string;
  email: string;
  role: "admin" | "user";
}

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
}

// NEW: Login credentials
export interface LoginInput {
  email: string;
  password: string;
}

// NEW: Internal database user
export interface UserWithPassword extends User {
  passwordHash: string;
}

// NEW: JWT payload
export interface AuthTokenPayload {
  sub: string;
  role: "admin" | "user";
}
