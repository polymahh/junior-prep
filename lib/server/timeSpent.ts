import { db } from "@/db"

// One row per user per day: today's time on the clock and how many cards were reviewed.
export async function recordReview(userId: string, time?: string) {
    const today = new Date(new Date().toISOString().split("T")[0])
    return db.timeSpent.upsert({
        where: { createdAt_userId: { createdAt: today, userId } },
        update: { ...(time ? { time } : {}), totalCards: { increment: 1 } },
        create: { time: time || "0", userId, createdAt: today, totalCards: 1 },
    })
}
