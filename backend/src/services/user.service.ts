import { User } from "@prisma/client";
import prisma from "../lib/prisma";
import { appAssert } from "../lib/utils/catch-errors";
import { HTTPStatus } from "../config/http.config";
import { UserRoles } from "../lib/enums/userRoles.enum";

type PublicUserFields = Pick<
  User,
  | "id"
  | "name"
  | "email"
  | "isEmailVerified"
  | "imgUrl"
  | "createdAt"
  | "updatedAt"
>;

type UserWithPassword = PublicUserFields & { password: string };

export const publicUserSelect = {
  id: true,
  name: true,
  email: true,
  isEmailVerified: true,
  imgUrl: true,
  createdAt: true,
  updatedAt: true,
};

// === getUserById ===
// Function Overloads
export async function getUserById(
  id: string,
  withPassword: true
): Promise<UserWithPassword | null>;

export async function getUserById(
  id: string,
  withPassword?: false
): Promise<PublicUserFields | null>;

// Implementation
export async function getUserById(
  id: string,
  withPassword = false
): Promise<UserWithPassword | PublicUserFields | null> {
  return prisma.user.findUnique({
    where: { id },
    select: withPassword
      ? {
          ...publicUserSelect,
          password: true,
        }
      : publicUserSelect,
  });
}

// === getUserByEmail ===
export async function getUserByEmail(
  email: string,
  withPassword: true
): Promise<UserWithPassword | null>;

export async function getUserByEmail(
  email: string,
  withPassword?: false
): Promise<PublicUserFields | null>;

export async function getUserByEmail(
  email: string,
  withPassword = false
): Promise<UserWithPassword | PublicUserFields | null> {
  return prisma.user.findUnique({
    where: { email },
    select: withPassword
      ? {
          ...publicUserSelect,
          password: true,
        }
      : publicUserSelect,
  });
}

export const createWalletForUser = async (userId: string) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  // Assert user exists and is NOT an admin
  appAssert(
    user && user.role !== UserRoles.ADMIN,
    HTTPStatus.FORBIDDEN,
    "Wallet creation forbidden: admins are not allowed to have wallets."
  );

  return prisma.wallet.create({ data: { userId } });
};
