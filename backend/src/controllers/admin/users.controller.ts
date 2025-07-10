import z from "zod";
import { HTTPStatus } from "../../config/http.config";
import prisma from "../../lib/prisma";
import { appAssert } from "../../lib/utils/catch-errors";
import catchErrors from "../../middlewares/ catchErrors";

export const getAllUsers = catchErrors(async (req, res) => {
  const {
    from = "0",
    limit = "20",
    search,
    minBalance,
    sortBy = "name",
    sortOrder = "desc",
  } = req.query as {
    from?: string;
    limit?: string;
    search?: string;
    minBalance?: string;
    sortBy?: "balance" | "name";
    sortOrder?: "asc" | "desc";
  };

  const skip = parseInt(from);
  const take = Math.min(parseInt(limit), 100);

  // Validate minBalance
  if (minBalance !== undefined) {
    const minBalNum = Number(minBalance);
    appAssert(
      !isNaN(minBalNum) && minBalNum >= 0,
      HTTPStatus.BAD_REQUEST,
      "minBalance must be a non-negative number"
    );
  }

  // Validate sortOrder
  appAssert(
    sortOrder === "asc" || sortOrder === "desc",
    HTTPStatus.BAD_REQUEST,
    "sortOrder must be 'asc' or 'desc'"
  );

  // Validate sortBy
  appAssert(
    sortBy === "balance" || sortBy === "name",
    HTTPStatus.BAD_REQUEST,
    "sortBy must be 'balance' or 'name'"
  );

  const where: any = { role: "user" };

  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
    ];
  }

  if (minBalance !== undefined) {
    where.wallet = {
      balance: { gte: Number(minBalance) },
    };
  }

  const orderBy =
    sortBy === "balance"
      ? { wallet: { balance: sortOrder } }
      : { name: sortOrder };

  const [users, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      skip,
      take,
      orderBy,
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        wallet: {
          select: {
            balance: true,
            transactions: {
              orderBy: { createdAt: "desc" },
              take: 1,
              select: {
                id: true,
                type: true,
                direction: true,
                amount: true,
                createdAt: true,
                transfer: {
                  select: {
                    sender: { select: { id: true, name: true } },
                    receiver: { select: { id: true, name: true } },
                  },
                },
              },
            },
          },
        },
      },
    }),
    prisma.user.count({ where }),
  ]);

  const formattedUsers = users.map((user) => {
    const lt = user.wallet?.transactions[0] ?? null;
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      balance: user.wallet?.balance ?? 0,
      lastTransaction: lt
        ? {
            id: lt.id,
            type: lt.type,
            direction: lt.direction,
            amount: lt.amount,
            createdAt: lt.createdAt,
            transfer: {
              sender: lt.transfer?.sender,
              receiver: lt.transfer?.receiver,
            },
          }
        : null,
    };
  });

  res.status(200).json({
    message: "Users fetched successfully.",
    total,
    users: formattedUsers,
  });
});

const UserIdParamSchema = z.object({
  userId: z.string().uuid("Invalid user ID"),
});

export const getUserDetails = catchErrors(async (req, res) => {
  const { userId } = UserIdParamSchema.parse(req.params);
  const { from = "0", limit = "20" } = req.query as {
    from?: string;
    limit?: string;
  };

  const skip = Math.max(parseInt(from), 0);
  const take = Math.min(parseInt(limit), 100);

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      wallet: {
        include: {
          transactions: {
            orderBy: { createdAt: "desc" },
            skip,
            take,
            include: {
              transfer: {
                select: {
                  sender: { select: { id: true, name: true } },
                  receiver: { select: { id: true, name: true } },
                },
              },
            },
          },
        },
      },
    },
  });

  appAssert(user, HTTPStatus.NOT_FOUND, "User not found");

  const totalTransactions = await prisma.walletTransaction.count({
    where: {
      walletId: user?.wallet?.id,
    },
  });

  // Format user response
  const formattedUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    wallet: {
      balance: user.wallet?.balance ?? 0,
      transactions:
        user.wallet?.transactions.map((tx) => ({
          id: tx.id,
          type: tx.type,
          direction: tx.direction,
          amount: tx.amount,
          createdAt: tx.createdAt,
          transferId: tx.transferId,
          transfer: tx.transfer
            ? {
                sender: tx.transfer.sender,
                receiver: tx.transfer.receiver,
              }
            : null,
        })) ?? [],
    },
  };

  res.status(200).json({
    message: "User details fetched successfully.",
    user: formattedUser,
    totalTransactions,
  });
});
