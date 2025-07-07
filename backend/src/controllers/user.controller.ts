import catchErrors from "../middlewares/ catchErrors";
import { HTTPStatus } from "../config/http.config";
import UserModel from "../db/models/user.model";
import { appAssert } from "../lib/utils/catch-errors";

export const getUserController = catchErrors(async (req, res) => {
  const user = await UserModel.findById(req.userId);
  appAssert(user, HTTPStatus.NOT_FOUND, "User not found");

  return res.status(HTTPStatus.OK).json({ user });
});
