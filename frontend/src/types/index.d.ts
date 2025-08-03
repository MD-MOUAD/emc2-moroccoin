type UserType = {
  id: string;
  name: string;
  email: string;
  imgUrl?: string;
  isEmailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
};

type verifyEmailTypes = { code: string };
type forgotPasswordTypes = { email: string };
type resetPasswordTypes = { password: string; code: string };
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

export type Beneficiary = {
  id: string;
  name: string;
  email: string;
  imgUrl: string | null;
};

export type Wallet = {
  balance: number;
  beneficiaries: Beneficiary[];
};

export type GetUserWalletResponse = {
  message: string;
  wallet: Wallet;
};

export type Transaction = {
  id: string;
  amount: number;
  direction: "credit" | "debit";
  type: "top_up" | "send" | "receive" | "refund";
  createdAt: string;
  transferId: string | null;
  transfer?: {
    sender: UserType;
    receiver: UserType;
  };
};

export type GetUserWalletTransactionsResponse = {
  message: string;
  total: number;
  transactions: Transaction[];
};

export type addBeneficiaryTypes = {
  beneficiaryEmail: string;
};
