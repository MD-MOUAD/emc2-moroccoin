import { Request, Response } from "express";
import catchErrors from "../../middlewares/ catchErrors";
import { RefundSchema } from "../../lib/validation/transaction.schema";
import { refundTransfer } from "../../services/admin.service";

export const refundTransferController = catchErrors(
  async (req: Request, res: Response) => {
    const { transferId, reason } = RefundSchema.parse(req.body);
    const result = await refundTransfer(req.userId, transferId, reason);
    res.status(200).json(result);
  }
);
