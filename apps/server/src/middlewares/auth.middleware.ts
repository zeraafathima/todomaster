import { createMiddleware } from "hono/factory";
import { auth } from "../auth";
import type { HonoAppContext } from "../auth";

export const withAuth = createMiddleware<HonoAppContext>(
  async (c, next) => {
    const session = await auth.api.getSession({
      headers: c.req.raw.headers, // Use raw headers instead of header()
    });

    if (!session) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    c.set("user", session.user);
    c.set("session", session.session);

    await next();
  }
);

export const maybeAuth = createMiddleware<HonoAppContext>(
  async (c, next) => {
    try {
      const session = await auth.api.getSession({
        headers: c.req.raw.headers, // Use raw headers instead of header()
      });

      if (session) {
        c.set("user", session.user);
        c.set("session", session.session);
      } else {
        c.set("user", null);
        c.set("session", null);
      }
    } catch (error) {
      // If session parsing fails, continue without auth
      c.set("user", null);
      c.set("session", null);
    }

    await next();
  }
);