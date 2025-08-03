import { z } from "zod";

const AmountSchema = z
  .number({
    required_error: "Amount is required",
    invalid_type_error: "Amount must be a number",
  })
  .positive("Amount must be greater than zero")
  .max(1_000_000, "Amount is too large")
  .refine((val) => Number.isInteger(val * 100), {
    message: "Amount must have at most two decimal places",
  });

export const TopUpSchema = z.object({
  amount: AmountSchema,
});

export const SendMoneySchema = z.object({
  receiverId: z
    .string({
      required_error: "Receiver ID is required.",
      invalid_type_error: "Receiver ID must be a string.",
    })
    .uuid("Receiver ID must be a valid UUID."),
  amount: AmountSchema,
});

export const RefundSchema = z.object({
  transferId: z
    .string({
      required_error: "Transfer ID is required.",
      invalid_type_error: "Transfer ID must be a string.",
    })
    .uuid("Transfer ID must be a valid UUID."),
  reason: z
    .string({
      required_error: "Reason for refund is required.",
      invalid_type_error: "Reason must be a string.",
    })
    .trim()
    .min(5, "Reason must be at least 5 characters long.")
    .max(255, "Reason must not exceed 255 characters."),
});

export const AddBeneficiarySchema = z.object({
  beneficiaryEmail: z
    .string({
      required_error: "Email is required",
      invalid_type_error: "Email must be a string",
    })
    .email("Invalid email address"),
});
