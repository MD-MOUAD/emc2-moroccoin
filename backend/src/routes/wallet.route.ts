import { Router } from "express";
import * as WalletController from "../controllers/wallet.controller";

const walletRoutes = Router();

// prefix: /wallet
walletRoutes.get("/", WalletController.getWalletDetails);
walletRoutes.post("/topup", WalletController.topUpWallet);
walletRoutes.post("/send", WalletController.sendMoney);
walletRoutes.get("/transactions", WalletController.getWalletTransactions);

export default walletRoutes;
