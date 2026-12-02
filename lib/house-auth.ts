import "server-only";
import { cookies } from "next/headers";
import { existsSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

// An existing session can still open its original device album for export.
export async function legacyStorageOwner() {
  const token = (await cookies()).get("unfold-house-session")?.value;
  if (!token) return null;
  const directory = process.env.UNFOLD_ACCOUNT_DIR || path.join(process.cwd(), ".house-data");
  const filename = path.join(directory, "accounts.sqlite");
  if (!existsSync(filename)) return null;
  const database = new DatabaseSync(filename, { readOnly: true });
  try {
    const hash = createHash("sha256").update(token).digest("hex");
    const row = database.prepare("SELECT account FROM sessions WHERE token = ? AND expires > ?").get(hash, Date.now());
    return typeof row?.account === "string" ? row.account : null;
  } finally {
    database.close();
  }
}
