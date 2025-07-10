import { z } from "zod";
import catchErrors from "../middlewares/ catchErrors";
import prisma from "../lib/prisma";
import { HTTPStatus } from "../config/http.config";
import { appAssert } from "../lib/utils/catch-errors";

export const getAllSessionsController = catchErrors(async (req, res) => {
  const sessions = await prisma.session.findMany({
    where: {
      userId: req.userId,
      expiresAt: {
        gt: new Date(),
      },
    },
    select: {
      id: true,
      userAgent: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return res.status(HTTPStatus.OK).json({
    sessions: sessions.map((session) => ({
      ...session,
      ...(session.id === req.sessionId && { isCurrent: true }),
    })),
  });
});

export const getSessionController = catchErrors(async (req, res) => {
  const sessionId = req?.sessionId;
  const session = await prisma.session.findUnique({
    where: { id: sessionId },
  });
  appAssert(session, HTTPStatus.NOT_FOUND, "Session not found");
  return res.status(HTTPStatus.OK).json({
    session,
  });
});

export const deleteSessionController = catchErrors(async (req, res) => {
  const sessionId = z.string().parse(req.params.id);
  const session = await prisma.session.delete({
    where: {
      id_userId: {
        id: sessionId,
        userId: req.userId,
      },
    },
  });
  appAssert(session, HTTPStatus.NOT_FOUND, "Session not found");
  return res.status(HTTPStatus.OK).json({
    message: "Session removed",
  });
});
