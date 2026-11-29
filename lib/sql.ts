import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

const DATABASE_URL_KEYS = [
  "DATABASE_URL",
  "POSTGRES_URL",
  "POSTGRES_PRISMA_URL",
  "database_DATABASE_URL",
  "database_POSTGRES_URL",
  "database_POSTGRES_PRISMA_URL",
] as const;

type SqlClient = NeonQueryFunction<false, false>;

const g = globalThis as typeof globalThis & {
  __gvSql?: { url: string; client: SqlClient };
};

export function getDatabaseUrl() {
  for (const key of DATABASE_URL_KEYS) {
    const value = process.env[key]?.trim() ?? "";
    if (/^postgres(ql)?:\/\//i.test(value)) return value;
  }
  return "";
}

export function getSql() {
  const url = getDatabaseUrl();
  if (!url) return null;
  if (g.__gvSql?.url === url) return g.__gvSql.client;
  const client = neon(url, {
    fetchOptions: { cache: "no-store" },
  });
  g.__gvSql = { url, client };
  return client;
}
