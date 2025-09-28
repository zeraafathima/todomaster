import { serve } from '@hono/node-server';
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { auth } from "./auth"; // Import your auth config
import todos from "./routes/todos";

const app = new Hono();

// Middleware
app.use("*", logger());
app.use("*", cors({
  origin: [process.env.WEB_URL!], // http://localhost:5173
  credentials: true,
  allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
  allowHeaders: ["Content-Type", "Authorization", "Cookie"],
}));

// Better Auth routes - IMPORTANT: This handles all auth
app.on(["POST", "GET"], "/api/auth/**", (c) => {
  return auth.handler(c.req.raw);
});

// Todo routes with auth middleware
app.route("/api/todos", todos);

// Health check
app.get("/health", (c) => {
  return c.json({ status: "ok", timestamp: new Date().toISOString() });
});

const port = parseInt(process.env.PORT || "8000");

serve({
  fetch: app.fetch,
  port: port,
});

console.log(`🚀 Server is running on http://localhost:${port}`);