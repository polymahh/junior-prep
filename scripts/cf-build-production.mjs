// Production build for Cloudflare without any local .env files.
// OpenNext bundles the values of every .env* file (for all modes) into the Worker, so local
// secrets in .env.development.local would otherwise be uploaded. This moves those files aside
// for the build and always puts them back.
import { execSync } from "node:child_process"
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmdirSync } from "node:fs"
import { join } from "node:path"

const stash = ".env-stash-during-build"
const files = readdirSync(".").filter(name => /^\.env(\..+)?$/.test(name) && name !== ".env.example")

mkdirSync(stash, { recursive: true })
for (const name of files) renameSync(name, join(stash, name))

const restore = () => {
    for (const name of files) if (existsSync(join(stash, name))) renameSync(join(stash, name), name)
    try {
        rmdirSync(stash)
    } catch {}
}
process.on("SIGINT", () => {
    restore()
    process.exit(130)
})

try {
    if (files.length) console.log(`Building without local env files: ${files.join(", ")}`)
    execSync("npx opennextjs-cloudflare build", { stdio: "inherit", env: { ...process.env, NEXTJS_ENV: "production" } })
} finally {
    restore()
}

// Fail loudly if any env values still made it into the bundle.
const bundled = readFileSync(".open-next/cloudflare/next-env.mjs", "utf-8")
if (/=\s*\{\s*"/.test(bundled)) {
    console.error("Env values were bundled into .open-next/cloudflare/next-env.mjs. Not deploying.")
    process.exit(1)
}
console.log("No local env values in the bundle.")
