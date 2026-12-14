import { z } from "zod";
export const paymentSchema = (min: number, max: number) =>
  z.object({
    name: z.string().trim().min(2, "Enter your full name.").max(80),
    email: z.email("Enter a valid email address."),
    country: z.string().regex(/^\+\d{1,3}$/),
    mobile: z
      .string()
      .regex(/^\d{7,12}$/, "Enter 7–12 digits, without spaces."),
    reference: z
      .string()
      .trim()
      .min(3, "Enter an invoice or customer reference.")
      .max(50),
    purpose: z.string().min(1, "Select a payment purpose."),
    amount: z
      .number({ error: "Enter a payment amount." })
      .min(min, `Minimum payment is ₹${min}.`)
      .max(max, `Maximum payment is ₹${max}.`)
      .refine(
        (n) => Math.abs(n * 100 - Math.round(n * 100)) < 0.00001,
        "Use at most two decimal places.",
      ),
  });
