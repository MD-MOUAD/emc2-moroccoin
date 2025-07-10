import "dotenv/config";
import cors from "cors";
import express from "express";
import cookieParser from "cookie-parser";
import { config } from "./config/app.config";
import authRoutes from "./routes/auth.route";
import sessionRoutes from "./routes/session.route";
import { errorHandler } from "./middlewares/errorHandler";
import prisma from "./lib/prisma"; // your prisma client
import authenticate from "./middlewares/authenticate";
import userRoutes from "./routes/user.route";
import walletRoutes from "./routes/wallet.route";
import adminRoutes from "./routes/admin.route";
import { authorize } from "./middlewares/authorize";
import { UserRoles } from "./lib/enums/userRoles.enum";

const app = express();
const BASE_PATH = config.BASE_PATH;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(
  cors({
    origin: config.APP_ORIGIN,
    credentials: true,
  })
);
app.use(cookieParser());

app.use(`${BASE_PATH}/auth`, authRoutes);
app.use(`${BASE_PATH}/session`, authenticate, sessionRoutes);
app.use(`${BASE_PATH}/user`, authenticate, userRoutes);
app.use(
  `${BASE_PATH}/wallet`,
  authenticate,
  authorize(UserRoles.USER),
  walletRoutes
);
app.use(
  `${BASE_PATH}/admin`,
  authenticate,
  authorize(UserRoles.ADMIN),
  adminRoutes
);

app.use(errorHandler);

const startServer = async () => {
  try {
    // Optional but recommended to check DB early
    await prisma.$connect();
    console.log("Database connected successfully");

    app.listen(config.PORT, () => {
      console.log(
        `Server listening on port ${config.PORT} in ${config.NODE_ENV} mode`
      );
    });
  } catch (error) {
    console.error("Failed to connect to database:", error);
    process.exit(1);
  }
};

startServer();
