import { db } from "@/db"
import { getToken } from "next-auth/jwt"
import { NextRequest, NextResponse } from "next/server"
import { ZodError } from "zod"

export async function getUserId(req: NextRequest) {
    const token = await getToken({ req })
    return (token?.id as string | undefined) ?? null
}

export const unauthorised = () => NextResponse.json({ message: "Sign in to manage your decks" }, { status: 401 })
export const notFound = () => NextResponse.json({ message: "Deck not found" }, { status: 404 })

// Only the owner can see or change a deck, and anything else looks like a missing deck.
export function findOwnedDeck(deckId: string, userId: string) {
    return db.customDeck.findFirst({ where: { id: deckId, userId }, select: { id: true } })
}

export function errorResponse(error: unknown) {
    if (error instanceof ZodError) {
        return NextResponse.json({ message: error.issues[0]?.message ?? "Invalid input" }, { status: 400 })
    }
    if (error instanceof SyntaxError) {
        return NextResponse.json({ message: "Invalid request body" }, { status: 400 })
    }
    console.error(error)
    return NextResponse.json({ message: "Something went wrong" }, { status: 500 })
}

type ReviewState = { lastReviewed: Date | null; interval: number }

// Same rule as the language decks: a card is due once `interval` days have passed since its last review.
export function isDue(card: ReviewState, now = Date.now()) {
    if (!card.lastReviewed) return true
    return card.lastReviewed.getTime() + card.interval * 24 * 60 * 60 * 1000 <= now
}
