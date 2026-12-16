import { db } from "@/db"
import { errorResponse, findOwnedDeck, getUserId, notFound, unauthorised } from "@/lib/server/customDecks"
import { recordReview } from "@/lib/server/timeSpent"
import { reviewSchema } from "@/lib/validators/customDecks"
import { NextRequest, NextResponse } from "next/server"

// Saves the result of one review. Reviews also count towards the dashboard's daily activity.
export async function POST(req: NextRequest, props: { params: Promise<{ deckId: string; cardId: string }> }) {
    const params = await props.params
    const userId = await getUserId(req)
    if (!userId) return unauthorised()
    try {
        const { time, ...review } = reviewSchema.parse(await req.json())
        if (!(await findOwnedDeck(params.deckId, userId))) return notFound()
        const updated = await db.customCard.updateMany({
            where: { id: params.cardId, deckId: params.deckId },
            data: { ...review, lastReviewed: new Date() },
        })
        if (!updated.count) return NextResponse.json({ message: "Card not found" }, { status: 404 })
        await recordReview(userId, time)
        return NextResponse.json({ message: "Review saved" })
    } catch (error) {
        return errorResponse(error)
    }
}
