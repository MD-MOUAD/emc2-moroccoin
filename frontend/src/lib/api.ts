import type {
  addBeneficiaryTypes,
  forgotPasswordTypes,
  GetUserWalletResponse,
  GetUserWalletTransactionsResponse,
  resetPasswordTypes,
  SessionResponseType,
  verifyEmailTypes,
} from "@/types";
import API from "./axios-client";
import type {
  LoginFormValues,
  RegisterFormValues,
} from "@/validations/auth.schema";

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

export const getUserWallet = async () =>
  await API.get<GetUserWalletResponse>(`/wallet`);
export const getUserWalletTransactions = async () =>
  await API.get<GetUserWalletTransactionsResponse>(`/wallet/transactions`);
export const addBeneficiary = async (data: addBeneficiaryTypes) =>
  await API.post("/wallet/add-beneficiary", data);

type sendMoneyTypes = {
  receiverId: string;
  amount: number;
};
export const sendMoney = async (data: sendMoneyTypes) =>
  await API.post("/wallet/send", data);

// find user by email
export const findUserByEmail = async (email: string) => {
  const res = await API.get(`/user/find`, { params: { email } });
  return res.data.user;
};
