import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { createId } from "@paralleldrive/cuid2";
import { eq, desc, and } from "drizzle-orm";
import { db, todo, user } from "../db";
import type { HonoAppContext } from "../auth";
import { auth } from "../auth";

const app = new Hono<HonoAppContext>();

// User type based on your auth context
interface AuthUser {
  id: string;
  email: string;
  name: string;
  [key: string]: any;
}

// Validation schemas
const createTodoSchema = z.object({
  title: z.string().min(1, "Title is required").max(255, "Title too long"),
  description: z.string().max(2000, "Description too long").optional().default(""),
});

const updateTodoSchema = z.object({
  title: z.string().min(1, "Title is required").max(255, "Title too long"),
  description: z.string().max(2000, "Description too long").optional().default(""),
});

// Middleware to require authentication

const requireAuth = async (c: any, next: any) => {
  const session = await auth.api.getSession({ headers: c.req.header() });
  
  if (!session || !session.user) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  
  c.set("user", session.user);
  await next();
};
// Apply auth middleware to all routes
app.use("*", requireAuth);

// GET /todos - Get all todos for the current user
app.get("/", async (c) => {
  try {
    const currentUser = c.get("user") as AuthUser;
    
    const todos = await db
      .select({
        id: todo.id,
        title: todo.title,
        description: todo.description,
        completed: todo.completed,
        createdAt: todo.createdAt,
        updatedAt: todo.updatedAt,
        userId: todo.userId,
        creatorName: user.name,
        creatorEmail: user.email,
      })
      .from(todo)
      .innerJoin(user, eq(todo.userId, user.id))
      .where(eq(todo.userId, currentUser.id))
      .orderBy(desc(todo.createdAt));

    const formattedTodos = todos.map((t) => ({
      id: t.id,
      title: t.title,
      description: t.description || "",
      completed: t.completed,
      createdAt: t.createdAt.toISOString(),
      updatedAt: t.updatedAt.toISOString(),
      creatorName: t.creatorName || t.creatorEmail?.split('@')[0] || 'Unknown',
      creatorEmail: t.creatorEmail,
      isOwner: t.userId === currentUser.id,
    }));

    return c.json(formattedTodos);
  } catch (error) {
    console.error("Error fetching todos:", error);
    return c.json({ error: "Failed to fetch todos" }, 500);
  }
});

// POST /todos - Create a new todo
app.post(
  "/",
  zValidator("json", createTodoSchema),
  async (c) => {
    try {
      const currentUser = c.get("user") as AuthUser;
      const { title, description } = c.req.valid("json");
      
      const todoId = createId();
      
      await db.insert(todo).values({
        id: todoId,
        title,
        description: description || null,
        userId: currentUser.id,
        completed: false,
      });

      const [newTodo] = await db
        .select({
          id: todo.id,
          title: todo.title,
          description: todo.description,
          completed: todo.completed,
          createdAt: todo.createdAt,
          updatedAt: todo.updatedAt,
          userId: todo.userId,
          creatorName: user.name,
          creatorEmail: user.email,
        })
        .from(todo)
        .innerJoin(user, eq(todo.userId, user.id))
        .where(eq(todo.id, todoId));

      return c.json({
        id: newTodo.id,
        title: newTodo.title,
        description: newTodo.description || "",
        completed: newTodo.completed,
        createdAt: newTodo.createdAt.toISOString(),
        updatedAt: newTodo.updatedAt.toISOString(),
        creatorName: newTodo.creatorName || newTodo.creatorEmail?.split('@')[0] || 'Unknown',
        creatorEmail: newTodo.creatorEmail,
        isOwner: true,
      }, 201);
    } catch (error) {
      console.error("Error creating todo:", error);
      return c.json({ error: "Failed to create todo" }, 500);
    }
  }
);

// PUT /todos/:id - Update a todo
app.put(
  "/:id",
  zValidator("json", updateTodoSchema),
  async (c) => {
    try {
      const currentUser = c.get("user") as AuthUser;
      const todoId = c.req.param("id");
      const { title, description } = c.req.valid("json");

      // Check if todo exists and belongs to user
      const [existingTodo] = await db
        .select()
        .from(todo)
        .where(and(eq(todo.id, todoId), eq(todo.userId, currentUser.id)));

      if (!existingTodo) {
        return c.json({ error: "Todo not found or not authorized" }, 404);
      }

      await db
        .update(todo)
        .set({
          title,
          description: description || null,
          updatedAt: new Date(),
        })
        .where(eq(todo.id, todoId));

      const [updatedTodo] = await db
        .select({
          id: todo.id,
          title: todo.title,
          description: todo.description,
          completed: todo.completed,
          createdAt: todo.createdAt,
          updatedAt: todo.updatedAt,
          userId: todo.userId,
          creatorName: user.name,
          creatorEmail: user.email,
        })
        .from(todo)
        .innerJoin(user, eq(todo.userId, user.id))
        .where(eq(todo.id, todoId));

      return c.json({
        id: updatedTodo.id,
        title: updatedTodo.title,
        description: updatedTodo.description || "",
        completed: updatedTodo.completed,
        createdAt: updatedTodo.createdAt.toISOString(),
        updatedAt: updatedTodo.updatedAt.toISOString(),
        creatorName: updatedTodo.creatorName || updatedTodo.creatorEmail?.split('@')[0] || 'Unknown',
        creatorEmail: updatedTodo.creatorEmail,
        isOwner: true,
      });
    } catch (error) {
      console.error("Error updating todo:", error);
      return c.json({ error: "Failed to update todo" }, 500);
    }
  }
);

// PATCH /todos/:id/toggle - Toggle todo completion status
app.patch("/:id/toggle", async (c) => {
  try {
    const currentUser = c.get("user") as AuthUser;
    const todoId = c.req.param("id");

    // Check if todo exists and belongs to user
    const [existingTodo] = await db
      .select()
      .from(todo)
      .where(and(eq(todo.id, todoId), eq(todo.userId, currentUser.id)));

    if (!existingTodo) {
      return c.json({ error: "Todo not found or not authorized" }, 404);
    }

    const newCompletedStatus = !existingTodo.completed;

    await db
      .update(todo)
      .set({
        completed: newCompletedStatus,
        updatedAt: new Date(),
      })
      .where(eq(todo.id, todoId));

    const [updatedTodo] = await db
      .select({
        id: todo.id,
        title: todo.title,
        description: todo.description,
        completed: todo.completed,
        createdAt: todo.createdAt,
        updatedAt: todo.updatedAt,
        userId: todo.userId,
        creatorName: user.name,
        creatorEmail: user.email,
      })
      .from(todo)
      .innerJoin(user, eq(todo.userId, user.id))
      .where(eq(todo.id, todoId));

    return c.json({
      id: updatedTodo.id,
      title: updatedTodo.title,
      description: updatedTodo.description || "",
      completed: updatedTodo.completed,
      createdAt: updatedTodo.createdAt.toISOString(),
      updatedAt: updatedTodo.updatedAt.toISOString(),
      creatorName: updatedTodo.creatorName || updatedTodo.creatorEmail?.split('@')[0] || 'Unknown',
      creatorEmail: updatedTodo.creatorEmail,
      isOwner: true,
    });
  } catch (error) {
    console.error("Error toggling todo:", error);
    return c.json({ error: "Failed to toggle todo" }, 500);
  }
});

// DELETE /todos/:id - Delete a todo
app.delete("/:id", async (c) => {
  try {
    const currentUser = c.get("user") as AuthUser;
    const todoId = c.req.param("id");

    // Check if todo exists and belongs to user
    const [existingTodo] = await db
      .select()
      .from(todo)
      .where(and(eq(todo.id, todoId), eq(todo.userId, currentUser.id)));

    if (!existingTodo) {
      return c.json({ error: "Todo not found or not authorized" }, 404);
    }

    await db.delete(todo).where(eq(todo.id, todoId));

    return c.json({ message: "Todo deleted successfully" });
  } catch (error) {
    console.error("Error deleting todo:", error);
    return c.json({ error: "Failed to delete todo" }, 500);
  }
});

// GET /todos/stats - Get todo statistics
app.get("/stats", async (c) => {
  try {
    const currentUser = c.get("user") as AuthUser;
    
    const todos = await db
      .select({
        completed: todo.completed,
      })
      .from(todo)
      .where(eq(todo.userId, currentUser.id));

    const stats = {
      total: todos.length,
      completed: todos.filter(t => t.completed).length,
      active: todos.filter(t => !t.completed).length,
    };

    return c.json(stats);
  } catch (error) {
    console.error("Error fetching stats:", error);
    return c.json({ error: "Failed to fetch stats" }, 500);
  }
});

export default app;