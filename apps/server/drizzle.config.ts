import { defineConfig } from "drizzle-kit";
import dotenv from "dotenv";

dotenv.config({ path: "../../.env" });

export default defineConfig({
  dialect: "mysql",                // ✅ correct key, not driver
  schema: "./src/db/*.ts",         // point to your schema files
  out: "./drizzle",                // migrations folder
  dbCredentials: {
    url: process.env.DATABASE_URL!, // ✅ correct property
  },
});
