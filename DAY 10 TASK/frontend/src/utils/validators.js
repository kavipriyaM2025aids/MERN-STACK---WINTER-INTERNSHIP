import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required")
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters")
});

export const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be 3-120 characters")
    .max(120, "Title must be 3-120 characters"),
  description: z.string().max(5000, "Description cannot exceed 5000 characters").optional().default(""),
  status: z.enum(["To do", "Doing", "Done"]).default("To do"),
  priority: z.enum(["Low", "Medium", "High"]).default("Medium"),
  dueDate: z.string().optional().default(""),
  assignedTo: z.string().optional().default("")
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(60),
  department: z.string().trim().max(60).optional().default(""),
  jobTitle: z.string().trim().max(60).optional().default(""),
  currentPassword: z.string().optional().default(""),
  newPassword: z
    .string()
    .optional()
    .default("")
    .refine((val) => !val || val.length >= 6, "New password must be at least 6 characters")
});
