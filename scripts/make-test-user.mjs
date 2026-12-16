// Creates (or resets) the local test login from .env.development.local in the LOCAL D1 database.
//   node scripts/make-test-user.mjs

import bcrypt from "bcryptjs"
import { execFileSync } from "node:child_process"
import { randomUUID } from "node:crypto"
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

const env = Object.fromEntries(
    readFileSync(".env.development.local", "utf-8")
        .split(/\r?\n/)
        .filter(line => /^[A-Z0-9_]+=/.test(line))
        .map(line => [line.slice(0, line.indexOf("=")), line.slice(line.indexOf("=") + 1)]),
)
const email = env.E2E_TEST_EMAIL
const password = env.E2E_TEST_PASSWORD
if (!email || !password) throw new Error("Set E2E_TEST_EMAIL and E2E_TEST_PASSWORD in .env.development.local")

const q = value => `'${String(value).replace(/'/g, "''")}'`
const now = new Date().toISOString()
const sql = `DELETE FROM "User" WHERE "email" = ${q(email)};
INSERT INTO "User" ("id", "username", "email", "password", "provider", "createdAt", "updateAt")
VALUES (${q(randomUUID())}, 'deck-tester', ${q(email)}, ${q(bcrypt.hashSync(password, 10))}, 'LOCAL', ${q(now)}, ${q(
    now,
)});`

// Passed as a file: shell quoting of SQL on Windows is unreliable.
const dir = mkdtempSync(join(tmpdir(), "jp-user-"))
const file = join(dir, "user.sql")
writeFileSync(file, sql)
try {
    execFileSync("npx", ["wrangler", "d1", "execute", "junior-prep", "--local", "--file", `"${file}"`], {
        stdio: ["ignore", "ignore", "inherit"],
        shell: process.platform === "win32",
        env: { ...process.env, WRANGLER_HIDE_BANNER: "true", CI: "1" },
    })
} finally {
    rmSync(dir, { recursive: true, force: true })
}
console.log(`Local test user ready: ${email}`)
