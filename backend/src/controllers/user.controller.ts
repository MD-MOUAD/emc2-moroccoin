import catchErrors from "../middlewares/ catchErrors";
import { HTTPStatus } from "../config/http.config";
import { appAssert } from "../lib/utils/catch-errors";
import { getUserById } from "../services/user.service";

export const getUserController = catchErrors(async (req, res) => {
  const user = await getUserById(req.userId);
  appAssert(user, HTTPStatus.NOT_FOUND, "User not found");

  return res.status(HTTPStatus.OK).json({ user });
});
