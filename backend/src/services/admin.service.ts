import { HTTPStatus } from "../config/http.config";
import prisma from "../lib/prisma";
import { appAssert } from "../lib/utils/catch-errors";

export const refundTransfer = async (
  refundedByUserId: string,
  transferId: string,
  reason: string
) => {
  const transfer = await prisma.transfer.findUnique({
    where: { id: transferId },
  });

  appAssert(transfer, HTTPStatus.NOT_FOUND, "Transfer not found");

  appAssert(
    transfer.status === "completed",
    HTTPStatus.BAD_REQUEST,
    "Transfer already refunded"
  );

  const [senderWallet, receiverWallet] = await Promise.all([
    prisma.wallet.findUnique({ where: { userId: transfer.senderId } }),
    prisma.wallet.findUnique({ where: { userId: transfer.receiverId } }),
  ]);

  appAssert(
    senderWallet && receiverWallet,
    HTTPStatus.BAD_REQUEST,
    "Wallets not found"
  );

  await prisma.$transaction(async (tx) => {
    // Update transfer status
    await tx.transfer.update({
      where: { id: transferId },
      data: { status: "refunded" },
    });

    // Update wallet balances
    await tx.wallet.update({
      where: { id: senderWallet.id },
      data: { balance: { increment: transfer.amount } },
    });

    await tx.wallet.update({
      where: { id: receiverWallet.id },
      data: { balance: { decrement: transfer.amount } },
    });

    // Add refund transactions
    await tx.walletTransaction.createMany({
      data: [
        {
          walletId: senderWallet.id,
          type: "refund",
          direction: "credit",
          amount: transfer.amount,
          transferId: transfer.id,
        },
        {
          walletId: receiverWallet.id,
          type: "refund",
          direction: "debit",
          amount: transfer.amount,
          transferId: transfer.id,
        },
      ],
    });

    // Log refund
    await tx.refund.create({
      data: {
        transferId,
        refundedByUserId,
        reason,
      },
    });
  });

  return { message: "Refund processed successfully." };
};
