import { Hono } from "hono";
import { auth } from "../auth";

export const authRoutes = new Hono()
  // Mount all Better Auth routes
  .all("/*", async (c) => {
    return auth.handler(c.req.raw);
  });