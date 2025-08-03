import catchErrors from "../middlewares/ catchErrors";
import { HTTPStatus } from "../config/http.config";
import { appAssert } from "../lib/utils/catch-errors";
import { getUserByEmail, getUserById } from "../services/user.service";
import { emailSchema } from "../lib/validation/auth.schema";
import z from "zod";

export const getUserController = catchErrors(async (req, res) => {
  const user = await getUserById(req.userId);
  appAssert(user, HTTPStatus.NOT_FOUND, "User not found");

  return res.status(HTTPStatus.OK).json({ user });
});

export const findUserController = catchErrors(async (req, res) => {
  const { email } = z.object({ email: emailSchema }).parse(req.query);
  const user = await getUserByEmail(email);
  appAssert(
    user && user.id !== req.userId,
    HTTPStatus.NOT_FOUND,
    "User not found"
  );

  return res.status(HTTPStatus.OK).json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      imgUrl: user.imgUrl,
    },
  });
});
