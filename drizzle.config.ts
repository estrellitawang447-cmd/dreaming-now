import { defineConfig } from "drizzle-kit";

export default defineConfig({
  out: "./drizzle",
  schema: "./modules/program/database/schema.ts",
  dialect: "sqlite",
});
