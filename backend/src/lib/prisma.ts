import { Prisma, PrismaClient } from "@prisma/client";
import { hashValue } from "./utils/bcrypt";
import { config } from "../config/app.config";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const prisma = globalForPrisma.prisma ?? new PrismaClient();

// Middleware 1: Hash password before saving
prisma.$use(async (params: Prisma.MiddlewareParams, next) => {
  if (params.model !== "User") return next(params);

  const shouldHash =
    params.action === "create" ||
    params.action === "update" ||
    params.action === "upsert";

  if (shouldHash) {
    const data = params.args.data;
    if (typeof data?.password === "string") {
      data.password = await hashValue(data.password);
    }
  }

  return next(params);
});

if (config.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

export default prisma;
