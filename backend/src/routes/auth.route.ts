import { Router } from "express";
import {
  loginController,
  logoutController,
  refreshTokenController,
  registerController,
  resetPasswordController,
  sendPasswordResetEmail,
  verifyEmailController,
} from "../controllers/auth.controller";
import authenticate from "../middlewares/authenticate";

const authRoutes = Router();

authRoutes.post("/register", registerController);
authRoutes.post("/login", loginController);
authRoutes.get("/refresh", refreshTokenController);
authRoutes.post("/verify/email", verifyEmailController);
authRoutes.post("/password/forgot", sendPasswordResetEmail);
authRoutes.post("/password/reset", resetPasswordController);

authRoutes.post("/logout", authenticate, logoutController);
export default authRoutes;
