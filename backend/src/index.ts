import "dotenv/config";
import cors from "cors";
import express from "express";
import cookieParser from "cookie-parser";
import { config } from "./config/app.config";
import authRoutes from "./routes/auth.route";
import sessionRoutes from "./routes/session.route";
import { errorHandler } from "./middlewares/errorHandler";
import connectDatabase from "./db";
import authenticate from "./middlewares/authenticate";
import userRoutes from "./routes/user.route";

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

app.use(errorHandler);

const startServer = async () => {
  try {
    await connectDatabase();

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
