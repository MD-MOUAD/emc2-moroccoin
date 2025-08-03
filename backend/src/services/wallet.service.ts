import { HTTPStatus } from "../config/http.config";
import prisma from "../lib/prisma";
import { appAssert } from "../lib/utils/catch-errors";
import { toCents } from "../lib/utils/money";
import { getUserByEmail, getUserById } from "./user.service";

export const getWalletDetails = async (userId: string) => {
  const wallet = await prisma.wallet.findUnique({
    where: { userId },
    include: {
      beneficiaries: {
        select: {
          id: true,
          name: true,
          email: true,
          imgUrl: true,
        },
      },
    },
  });

  appAssert(wallet, HTTPStatus.NOT_FOUND, "Wallet not found");

  return {
    message: "Wallet details fetched successfully.",
    wallet,
  };
};

export const topUp = async (userId: string, amount: number) => {
  const wallet = await prisma.wallet.findUnique({ where: { userId } });
  appAssert(wallet, HTTPStatus.NOT_FOUND, "Wallet not found");

  const amountInCents = toCents(amount);

  const [, transaction] = await prisma.$transaction([
    prisma.walletTopup.create({
      data: {
        walletId: wallet.id,
        amount: amountInCents,
      },
    }),
    prisma.walletTransaction.create({
      data: {
        walletId: wallet.id,
        type: "top_up",
        direction: "credit",
        amount: amountInCents,
      },
    }),
    prisma.wallet.update({
      where: { id: wallet.id },
      data: { balance: { increment: amountInCents } },
    }),
  ]);

  return { message: "Wallet topped up successfully.", transaction };
};

export const sendMoney = async (
  senderId: string,
  receiverId: string,
  amount: number
) => {
  appAssert(
    senderId !== receiverId,
    HTTPStatus.BAD_REQUEST,
    "Cannot send money to yourself"
  );

  const amountInCents = toCents(amount);

  const [sender, receiver] = await Promise.all([
    prisma.wallet.findUnique({ where: { userId: senderId } }),
    prisma.wallet.findUnique({ where: { userId: receiverId } }),
  ]);

  appAssert(sender, HTTPStatus.NOT_FOUND, "Sender wallet not found");
  appAssert(receiver, HTTPStatus.NOT_FOUND, "Receiver wallet not found");

  appAssert(
    sender.balance >= amountInCents,
    HTTPStatus.BAD_REQUEST,
    "Insufficient balance"
  );

  const transfer = await prisma.$transaction(async (tx) => {
    const createdTransfer = await tx.transfer.create({
      data: {
        senderId,
        receiverId,
        amount: amountInCents,
      },
    });

    await tx.wallet.update({
      where: { id: sender.id },
      data: { balance: { decrement: amountInCents } },
    });

    await tx.wallet.update({
      where: { id: receiver.id },
      data: { balance: { increment: amountInCents } },
    });

    await tx.walletTransaction.createMany({
      data: [
        {
          walletId: sender.id,
          type: "send",
          direction: "debit",
          amount: amountInCents,
          transferId: createdTransfer.id,
        },
        {
          walletId: receiver.id,
          type: "receive",
          direction: "credit",
          amount: amountInCents,
          transferId: createdTransfer.id,
        },
      ],
    });

    return createdTransfer;
  });

  return { message: "Transfer completed", transfer };
};

export const getWalletTransactions = async (userId: string) => {
  const transactions = await prisma.walletTransaction.findMany({
    where: { wallet: { userId } },
    orderBy: { createdAt: "desc" },
    include: {
      transfer: {
        select: {
          sender: {
            select: { id: true, name: true, email: true, imgUrl: true },
          },
          receiver: {
            select: { id: true, name: true, email: true, imgUrl: true },
          },
        },
      },
    },
  });

  return {
    message: "Wallet transactions fetched successfully.",
    total: transactions.length,
    transactions,
  };
};

export const addBeneficiary = async (
  userId: string,
  beneficiaryEmail: string
) => {
  const [user, beneficiary] = await Promise.all([
    getUserById(userId),
    getUserByEmail(beneficiaryEmail),
  ]);

  appAssert(user, HTTPStatus.NOT_FOUND, "User not found");
  appAssert(beneficiary, HTTPStatus.NOT_FOUND, "Beneficiary user not found");
  appAssert(
    beneficiary.id !== userId,
    HTTPStatus.BAD_REQUEST,
    "Cannot add yourself"
  );

  const wallet = await prisma.wallet.findUnique({ where: { userId } });
  appAssert(wallet, HTTPStatus.NOT_FOUND, "Wallet not found");

  await prisma.wallet.update({
    where: { id: wallet.id },
    data: {
      beneficiaries: {
        connect: { id: beneficiary.id },
      },
    },
  });

  return {
    message: "Beneficiary added successfully.",
    beneficiary,
  };
};
