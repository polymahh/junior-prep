import { getCloudflareContext } from "@opennextjs/cloudflare"
import { PrismaD1 } from "@prisma/adapter-d1"
import { PrismaClient } from "@prisma/client"

// One client per D1 binding. The binding comes from the Worker's request context
// (in `next dev` too, through initOpenNextCloudflareForDev in next.config.mjs).
const clients = new WeakMap<D1Database, PrismaClient>()

function client(): PrismaClient {
    const { env } = getCloudflareContext()
    if (!env.DB) throw new Error("The D1 binding `DB` is missing. Check wrangler.jsonc.")
    let prisma = clients.get(env.DB)
    if (!prisma) {
        prisma = new PrismaClient({ adapter: new PrismaD1(env.DB) })
        clients.set(env.DB, prisma)
    }
    return prisma
}

// `db` keeps the old import working everywhere: each property access resolves the client
// for the current request, so nothing touches the database at import time.
export const db = new Proxy({} as PrismaClient, {
    get(_target, prop) {
        const prisma = client()
        const value = Reflect.get(prisma, prop, prisma)
        return typeof value === "function" ? value.bind(prisma) : value
    },
})
