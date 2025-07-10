import prisma from "../../lib/prisma";
import catchErrors from "../../middlewares/ catchErrors";

export const getAllTransactions = catchErrors(async (req, res) => {
  const {
    from = "0",
    limit = "20",
    type,
    direction,
    userId,
  } = req.query as {
    from?: string;
    limit?: string;
    type?: string;
    direction?: string;
    userId?: string;
  };

  const skip = parseInt(from);
  const take = Math.min(parseInt(limit), 100);

  const where: any = {};

  if (type) where.type = type;
  if (direction) where.direction = direction;
  if (userId) {
    where.wallet = {
      userId: userId,
    };
  }

  const [transactions, total] = await prisma.$transaction([
    prisma.walletTransaction.findMany({
      where,
      skip,
      take,
      orderBy: { createdAt: "desc" },
      include: {
        wallet: {
          include: {
            user: {
              select: { id: true, name: true, email: true },
            },
          },
        },
        transfer: {
          select: {
            sender: { select: { id: true, name: true, email: true } },
            receiver: { select: { id: true, name: true, email: true } },
          },
        },
      },
    }),
    prisma.walletTransaction.count({ where }),
  ]);

  // Format transactions
  const formattedTransactions = transactions.map((tx) => ({
    id: tx.id,
    type: tx.type,
    direction: tx.direction,
    amount: tx.amount,
    createdAt: tx.createdAt,
    transferId: tx.transferId,
    user: {
      id: tx.wallet?.user?.id ?? null,
      name: tx.wallet?.user?.name ?? null,
      email: tx.wallet?.user?.email ?? null,
    },

    transfer: tx.transfer
      ? {
          sender: tx.transfer.sender,
          receiver: tx.transfer.receiver,
        }
      : null,
  }));

  res.status(200).json({
    message: "Transactions fetched successfully",
    total,
    transactions: formattedTransactions,
  });
});
