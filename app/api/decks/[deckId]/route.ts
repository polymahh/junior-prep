import { db } from "@/db"
import { errorResponse, findOwnedDeck, getUserId, notFound, unauthorised } from "@/lib/server/customDecks"
import { deckUpdateSchema } from "@/lib/validators/customDecks"
import { NextRequest, NextResponse } from "next/server"

type Params = { params: Promise<{ deckId: string }> }

export async function GET(req: NextRequest, props: Params) {
    const params = await props.params
    const userId = await getUserId(req)
    if (!userId) return unauthorised()
    try {
        const deck = await db.customDeck.findFirst({
            where: { id: params.deckId, userId },
            include: { cards: { orderBy: { createdAt: "desc" } } },
        })
        if (!deck) return notFound()
        return NextResponse.json({ deck })
    } catch (error) {
        return errorResponse(error)
    }
}

export async function PATCH(req: NextRequest, props: Params) {
    const params = await props.params
    const userId = await getUserId(req)
    if (!userId) return unauthorised()
    try {
        const data = deckUpdateSchema.parse(await req.json())
        if (!(await findOwnedDeck(params.deckId, userId))) return notFound()
        const deck = await db.customDeck.update({
            where: { id: params.deckId },
            data: { ...data, ...(data.description !== undefined ? { description: data.description || null } : {}) },
        })
        return NextResponse.json({ deck })
    } catch (error) {
        return errorResponse(error)
    }
}

export async function DELETE(req: NextRequest, props: Params) {
    const params = await props.params
    const userId = await getUserId(req)
    if (!userId) return unauthorised()
    try {
        if (!(await findOwnedDeck(params.deckId, userId))) return notFound()
        await db.customDeck.delete({ where: { id: params.deckId } })
        return NextResponse.json({ message: "Deck deleted" })
    } catch (error) {
        return errorResponse(error)
    }
}
