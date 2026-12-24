import { PrismaClient } from "@prisma/client";

import { resolveDatabaseUrl } from "./databaseUrl.js";
import { env } from "./env.js";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

function createPrismaClient(): PrismaClient {
  const datasourceUrl = resolveDatabaseUrl(process.env.DATABASE_URL);

  return datasourceUrl === undefined
    ? new PrismaClient()
    : new PrismaClient({ datasourceUrl });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (env.nodeEnv !== "production") {
  globalForPrisma.prisma = prisma;
}
