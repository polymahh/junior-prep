import { db } from "@/db"
import { errorResponse, findOwnedDeck, getUserId, notFound, unauthorised } from "@/lib/server/customDecks"
import { DECK_LIMITS, cardSchema } from "@/lib/validators/customDecks"
import { NextRequest, NextResponse } from "next/server"

export async function POST(req: NextRequest, props: { params: Promise<{ deckId: string }> }) {
    const params = await props.params
    const userId = await getUserId(req)
    if (!userId) return unauthorised()
    try {
        const data = cardSchema.parse(await req.json())
        if (!(await findOwnedDeck(params.deckId, userId))) return notFound()
        const count = await db.customCard.count({ where: { deckId: params.deckId } })
        if (count >= DECK_LIMITS.cardsPerDeck) {
            return NextResponse.json(
                { message: `A deck can hold up to ${DECK_LIMITS.cardsPerDeck} cards. Start a new deck for more.` },
                { status: 400 },
            )
        }
        // touching the deck keeps the most recently edited deck at the top of the list
        const [card] = await db.$transaction([
            db.customCard.create({ data: { ...data, deckId: params.deckId } }),
            db.customDeck.update({ where: { id: params.deckId }, data: { updatedAt: new Date() } }),
        ])
        return NextResponse.json({ card }, { status: 201 })
    } catch (error) {
        return errorResponse(error)
    }
}
