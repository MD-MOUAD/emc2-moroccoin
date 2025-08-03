import { Request, Response } from "express";
import * as WalletService from "../services/wallet.service";
import {
  TopUpSchema,
  SendMoneySchema,
  AddBeneficiarySchema,
} from "../lib/validation/wallet.schema";
import catchErrors from "../middlewares/ catchErrors";

export const getWalletDetails = catchErrors(
  async (req: Request, res: Response) => {
    const result = await WalletService.getWalletDetails(req.userId);
    res.status(200).json(result);
  }
);

export const topUpWallet = catchErrors(async (req: Request, res: Response) => {
  const { amount } = TopUpSchema.parse(req.body);
  const result = await WalletService.topUp(req.userId, amount);
  res.status(201).json(result);
});

export const sendMoney = catchErrors(async (req: Request, res: Response) => {
  const { receiverId, amount } = SendMoneySchema.parse(req.body);
  const result = await WalletService.sendMoney(req.userId, receiverId, amount);
  res.status(201).json(result);
});

export const getWalletTransactions = catchErrors(
  async (req: Request, res: Response) => {
    const result = await WalletService.getWalletTransactions(req.userId);
    res.status(200).json(result);
  }
);

export const addBeneficiary = catchErrors(
  async (req: Request, res: Response) => {
    const { beneficiaryEmail } = AddBeneficiarySchema.parse(req.body);

    const result = await WalletService.addBeneficiary(
      req.userId,
      beneficiaryEmail
    );
    res.status(201).json(result);
  }
);
