import { z } from "zod";

// ✅ define all body fields in one schema
export const registerUserSchema = z.object({
  name: z.string().min(3, {message:"Username must be at least 3 characters"}),
  email: z.email({message:"Invalid email format"}),
  password: z.string().min(6, {message:"Password must be at least 6 characters"}),
});


export const LoginUserSchema = z.object({
  email: z.email({message:"Invalid email format"}),
  password: z.string().min(6, {message:"Password must be at least 6 characters"}),
});
