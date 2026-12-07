import "dotenv/config";
import { defineConfig } from "prisma/config";

const postgres = process.env.MIREA_DATABASE_PROVIDER === "postgresql";

export default defineConfig({
  schema: postgres ? "prisma/postgres/schema.prisma" : "prisma/schema.prisma",
  migrations: {
    path: postgres ? "prisma/postgres/migrations" : "prisma/migrations",
  },
});
