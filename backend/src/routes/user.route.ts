import { Router } from "express";
import {
  findUserController,
  getUserController,
} from "../controllers/user.controller";

const userRoutes = Router();

// prefix: /user
userRoutes.get("/", getUserController);
userRoutes.get("/find", findUserController);

export default userRoutes;
