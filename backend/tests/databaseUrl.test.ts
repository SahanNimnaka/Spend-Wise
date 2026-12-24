import { describe, expect, it } from "vitest";

import { resolveDatabaseUrl } from "../src/config/databaseUrl.js";

const POOLER = "postgresql://user:p%40ss@pooler.example.com:6543/postgres";

describe("resolveDatabaseUrl", () => {
  it("adds the PgBouncer parameters for the transaction pooler", () => {
    expect(resolveDatabaseUrl(POOLER)).toBe(
      `${POOLER}?pgbouncer=true&connection_limit=1`,
    );
  });

  it("keeps an explicit connection limit and other parameters", () => {
    const url = new URL(
      resolveDatabaseUrl(`${POOLER}?sslmode=require&connection_limit=3`) ?? "",
    );

    expect(url.searchParams.get("sslmode")).toBe("require");
    expect(url.searchParams.get("connection_limit")).toBe("3");
    expect(url.searchParams.get("pgbouncer")).toBe("true");
  });

  it("returns a complete pooler URL unchanged", () => {
    const complete = `${POOLER}?pgbouncer=true&connection_limit=1`;

    expect(resolveDatabaseUrl(complete)).toBe(complete);
  });

  it("leaves other URLs unchanged", () => {
    const local = "postgresql://user:pass@localhost:5432/spendwise_db?schema=public";

    expect(resolveDatabaseUrl(local)).toBe(local);
    expect(resolveDatabaseUrl("not a url")).toBe("not a url");
    expect(resolveDatabaseUrl(undefined)).toBeUndefined();
  });
});
