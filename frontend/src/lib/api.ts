import API from "./axios-client";
import type {
  LoginFormValues,
  RegisterFormValues,
} from "@/validations/auth.schema";

type verifyEmailTypes = { code: string };
type forgotPasswordTypes = { email: string };
type resetPasswordTypes = { password: string; code: string };

export const login = async (data: LoginFormValues) =>
  await API.post("/auth/login", data);

export const register = async (data: RegisterFormValues) =>
  await API.post(`/auth/register`, data);

export const verifyEmail = async (data: verifyEmailTypes) =>
  await API.post(`/auth/verify/email`, data);

export const forgotPassword = async (data: forgotPasswordTypes) =>
  await API.post(`/auth/password/forgot`, data);

export const resetPassword = async (data: resetPasswordTypes) =>
  await API.post(`/auth/password/reset`, data);

export const getUser = async () => await API.get(`/user`);

export const logout = async () => await API.post(`/auth/logout`);

// sessions
type SessionType = {
  id: string;
  userId: string;
  userAgent: string;
  createdAt: string;
  expiresAt: string;
  isCurrent: boolean;
};

type SessionResponseType = {
  message: string;
  sessions: SessionType[];
};
export const getAllSessions = async () => {
  const response = await API.get<SessionResponseType>(`/session/all`);
  return response.data;
};

export const deleteSession = async (id: string) =>
  await API.delete(`/session/${id}`);

// User wallet
type TopupTypes = { amount: number };
export const walletTopup = async (data: TopupTypes) =>
  await API.post("/wallet/topup", data);
