import { useMutation } from "@tanstack/react-query";
import { post } from "@/api/client";

export interface AuthResponse {
  token: string;
  userId: string;
  email: string;
  username: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export function useRegister() {
  return useMutation({
    mutationFn: (payload: RegisterPayload) =>
      post<AuthResponse>("/auth/register", payload),
  });
}

export function useLogin() {
  return useMutation({
    mutationFn: (payload: LoginPayload) =>
      post<AuthResponse>("/auth/login", payload),
  });
}
