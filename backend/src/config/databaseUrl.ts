const TRANSACTION_POOLER_PORT = "6543";

/**
 * Supabase's transaction pooler (port 6543) shares server connections between
 * clients, so Prisma must not use named prepared statements there. Without
 * `pgbouncer=true`, queries fail intermittently with
 * `prepared statement "s0" already exists`.
 *
 * Other URLs, including local ones, are returned unchanged.
 */
export function resolveDatabaseUrl(
  databaseUrl: string | undefined,
): string | undefined {
  if (databaseUrl === undefined || !URL.canParse(databaseUrl)) {
    // Prisma reports missing and malformed URLs itself.
    return databaseUrl;
  }

  const url = new URL(databaseUrl);

  if (url.port !== TRANSACTION_POOLER_PORT) {
    return databaseUrl;
  }

  url.searchParams.set("pgbouncer", "true");

  if (!url.searchParams.has("connection_limit")) {
    url.searchParams.set("connection_limit", "1");
  }

  return url.toString();
}
