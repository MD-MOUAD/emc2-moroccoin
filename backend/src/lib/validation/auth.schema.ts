import { z } from "zod";

/**
 * Name Schema
 */
export const nameSchema = z
  .string({
    required_error: "Name is required",
    invalid_type_error: "Name must be a string",
  })
  .trim()
  .min(2, { message: "Name must be at least 2 characters long." })
  .max(50, { message: "Name must be at most 50 characters long." })
  .regex(/^[a-zA-Z\s]+$/, {
    message: "Name can only contain letters and spaces.",
  });

/**
 * Email validation schema with normalization
 */
export const emailSchema = z
  .string({
    required_error: "Email is required",
    invalid_type_error: "Email must be a string",
  })
  .trim()
  .toLowerCase()
  .email("Invalid email address")
  .max(255, "Email must be at most 255 characters");

/**
 * Strong password validation schema
 */
const passwordSchema = z
  .string({
    required_error: "Password is required",
    invalid_type_error: "Password must be a string",
  })
  .min(8, "Password must be at least 8 characters long")
  .max(50, "Password must be at most 50 characters long");
//! use strong password validation schema
// const passwordSchema = z
//   .string({
//     required_error: "Password is required",
//     invalid_type_error: "Password must be a string",
//   })
//   .min(8, "Password must be at least 8 characters long")
//   .max(100, "Password must be at most 100 characters long")
//   .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
//   .regex(/[a-z]/, "Password must contain at least one lowercase letter")
//   .regex(/[0-9]/, "Password must contain at least one number")
//   .regex(
//     /[!@#$%^&*(),.?":{}|<>]/,
//     "Password must contain at least one special character"
//   );

/**
 * Optional user-agent string schema
 */
const userAgentSchema = z
  .string({
    invalid_type_error: "User agent must be a string",
  })
  .max(1024, "User agent is too long");

/**
 * Login schema
 */
export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  userAgent: userAgentSchema.optional(),
});

/**
 * Register schema: login + confirm password
 */
export const registerSchema = loginSchema
  .extend({
    name: nameSchema,
    confirmPassword: z.string({
      required_error: "Please confirm your password",
      invalid_type_error: "Confirm password must be a string",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const verificationCodeSchema = z.string().trim().min(1).max(25);

export const verificationEmailSchema = z.object({
  code: verificationCodeSchema,
});

export const resetPasswordSchema = z.object({
  code: verificationCodeSchema,
  password: passwordSchema,
});
