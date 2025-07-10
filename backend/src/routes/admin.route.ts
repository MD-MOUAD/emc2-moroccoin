import { Router } from "express";
import { refundTransferController } from "../controllers/admin/refund.controller";
import {
  getAllUsers,
  getUserDetails,
} from "../controllers/admin/users.controller";
import { getAllTransactions } from "../controllers/admin/transactions.controller";

const adminRoutes = Router();

// prefix: /admin
adminRoutes.post("/refund", refundTransferController);
adminRoutes.get("/users", getAllUsers);
adminRoutes.get("/users/:userId", getUserDetails);
adminRoutes.get("/transactions", getAllTransactions);

export default adminRoutes;
