import { db } from "@/db"
import { errorResponse, getUserId, isDue, unauthorised } from "@/lib/server/customDecks"
import { DECK_LIMITS, deckSchema } from "@/lib/validators/customDecks"
import { NextRequest, NextResponse } from "next/server"

// All of the signed-in user's decks, with the stats the deck list shows.
export async function GET(req: NextRequest) {
    const userId = await getUserId(req)
    if (!userId) return unauthorised()
    try {
        const decks = await db.customDeck.findMany({
            where: { userId },
            orderBy: { updatedAt: "desc" },
            include: { cards: { select: { lastReviewed: true, interval: true, response: true } } },
        })
        const now = Date.now()
        return NextResponse.json({
            decks: decks.map(({ cards, ...deck }) => ({
                ...deck,
                cardCount: cards.length,
                dueCount: cards.filter(card => isDue(card, now)).length,
                masteredCount: cards.filter(card => card.response === "good" || card.response === "easy").length,
                lastStudied:
                    cards.reduce<Date | null>(
                        (latest, card) =>
                            card.lastReviewed && (!latest || card.lastReviewed > latest) ? card.lastReviewed : latest,
                        null,
                    ) ?? null,
            })),
        })
    } catch (error) {
        return errorResponse(error)
    }
}

export async function POST(req: NextRequest) {
    const userId = await getUserId(req)
    if (!userId) return unauthorised()
    try {
        const data = deckSchema.parse(await req.json())
        const existing = await db.customDeck.count({ where: { userId } })
        if (existing >= DECK_LIMITS.decksPerUser) {
            return NextResponse.json(
                { message: `You can have up to ${DECK_LIMITS.decksPerUser} decks. Delete one to make room.` },
                { status: 400 },
            )
        }
        const deck = await db.customDeck.create({
            data: { ...data, description: data.description || null, userId },
        })
        return NextResponse.json({ deck }, { status: 201 })
    } catch (error) {
        return errorResponse(error)
    }
}
