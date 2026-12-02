import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, createHash } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";

export const memberCookie = "unfold-pair";
export const token = () => randomBytes(32).toString("base64url");
export const digest = (value: string) => createHash("sha256").update(value).digest("hex");
let connection: DatabaseSync | undefined;
export function houses() {
  if (connection) return connection;
  const dir = process.env.UNFOLD_PAIR_DIR || path.join(process.cwd(), ".house-data");
  mkdirSync(dir, {recursive:true});
  const db = new DatabaseSync(path.join(dir, "pairs.sqlite"));
  db.exec(`PRAGMA journal_mode=WAL;
    PRAGMA busy_timeout=5000;
    CREATE TABLE IF NOT EXISTS pairs(
      id TEXT PRIMARY KEY, owner TEXT NOT NULL UNIQUE, partner TEXT UNIQUE,
      invite TEXT UNIQUE, expires INTEGER, version INTEGER NOT NULL DEFAULT 1, book TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS pair_emails (
      email TEXT PRIMARY KEY, room TEXT NOT NULL, slot INTEGER NOT NULL,
      UNIQUE(room,slot)
    );
    CREATE TABLE IF NOT EXISTS pair_sessions (
      hash TEXT PRIMARY KEY, room TEXT NOT NULL, slot INTEGER NOT NULL, expires INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS pair_codes (
      id TEXT PRIMARY KEY, email TEXT NOT NULL, purpose TEXT NOT NULL, room TEXT, slot INTEGER,
      proof TEXT NOT NULL, issued INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, used INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS pair_codes_email ON pair_codes(email,issued);`);
  connection = db;
  return db;
}
export function member(cookie?: string) {
  if (!cookie || !/^[\w-]{43}$/.test(cookie)) return null;
  const hash = digest(cookie);
  return houses().prepare(`SELECT id,version, owner=? AS owner, partner IS NOT NULL AS paired FROM pairs WHERE owner=? OR partner=?
    UNION ALL SELECT p.id,p.version,s.slot=0,p.partner IS NOT NULL FROM pair_sessions s JOIN pairs p ON p.id=s.room
    WHERE s.hash=? AND s.expires>?`).get(hash,hash,hash,hash,Date.now()) as
    {id:string;version:number;owner:number;paired:number}|undefined;
}
export function signIn(req:NextRequest, secret:string) {
  const response=NextResponse.json({ok:true},{headers:{"Cache-Control":"no-store"}});
  response.cookies.set(memberCookie,secret,{httpOnly:true,sameSite:"lax",secure:req.nextUrl.protocol==="https:",path:"/",maxAge:365*86400});
  return response;
}
