// apps/server/src/db/client.ts
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";

// import schemas
import * as authSchema from "./auth-schema";
import * as todoSchema from "./todo-schema";

// create MySQL connection pool
const pool = mysql.createPool({
  uri: process.env.DATABASE_URL as string,
});

// drizzle instance with schema
export const db = drizzle(pool, {
  schema: {
    ...authSchema,
    ...todoSchema,
  },
  mode: "default",
});

// Export individual tables for convenience
export const { user, session, account, verification } = authSchema;
export const { todo } = todoSchema;