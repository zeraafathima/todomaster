import { z } from "zod";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";

// Todo validation schemas
export const createTodoSchema = z.object({
  title: z.string().min(1, "Title is required").max(255, "Title is too long"),
  description: z.string().max(2000, "Description is too long").optional().default(""),
});

export const updateTodoSchema = z.object({
  title: z.string().min(1, "Title is required").max(255, "Title is too long"),
  description: z.string().max(2000, "Description is too long").optional().default(""),
});

export const toggleTodoSchema = z.object({
  completed: z.boolean(),
});

// Types
export type CreateTodoInput = z.infer<typeof createTodoSchema>;
export type UpdateTodoInput = z.infer<typeof updateTodoSchema>;
export type ToggleTodoInput = z.infer<typeof toggleTodoSchema>;

// User validation schemas
export const createUserSchema = z.object({
  email: z.string().email("Invalid email format"),
  name: z.string().min(1, "Name is required").max(255, "Name is too long"),
  image: z.string().url().optional(),
});

export const updateUserSchema = z.object({
  name: z.string().min(1, "Name is required").max(255, "Name is too long").optional(),
  image: z.string().url().optional(),
});

// Response types
export interface TodoResponse {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
  creatorName: string;
  creatorEmail: string;
  isOwner: boolean;
}

export interface TodoStatsResponse {
  total: number;
  completed: number;
  active: number;
}

export interface UserResponse {
  id: string;
  email: string;
  name: string;
  image?: string;
  createdAt: string;
  updatedAt: string;
}