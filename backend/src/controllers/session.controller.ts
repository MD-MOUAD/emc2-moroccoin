import { z } from "zod";
import catchErrors from "../middlewares/ catchErrors";
import SessionModel from "../db/models/session.model";
import { HTTPStatus } from "../config/http.config";
import { appAssert } from "../lib/utils/catch-errors";

export const getAllSessionsController = catchErrors(async (req, res) => {
  const sessions = await SessionModel.find(
    {
      userId: req.userId,
      expiresAt: { $gt: new Date() },
    },
    { _id: 1, userAgent: 1, createdAt: 1 },
    { sort: { createdAt: -1 } }
  );
  return res.status(HTTPStatus.OK).json({
    sessions: sessions.map((session) => ({
      ...session.toObject(),
      ...(session.id === req.sessionId && {
        isCurrent: true,
      }),
    })),
  });
});

export const getSessionController = catchErrors(async (req, res) => {
  const sessionId = req?.sessionId;
  const session = await SessionModel.findById(sessionId);
  appAssert(session, HTTPStatus.NOT_FOUND, "Session not found");
  return res.status(HTTPStatus.OK).json({
    session,
  });
});

export const deleteSessionController = catchErrors(async (req, res) => {
  const sessionId = z.string().parse(req.params.id);
  const session = await SessionModel.findOneAndDelete({
    _id: sessionId,
    userId: req.userId,
  });
  appAssert(session, HTTPStatus.NOT_FOUND, "Session not found");
  return res.status(HTTPStatus.OK).json({
    message: "Session removed",
  });
});
