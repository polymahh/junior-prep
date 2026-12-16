import { db } from "@/db"
import { errorResponse, findOwnedDeck, getUserId, notFound, unauthorised } from "@/lib/server/customDecks"
import { cardUpdateSchema } from "@/lib/validators/customDecks"
import { NextRequest, NextResponse } from "next/server"

type Params = { params: Promise<{ deckId: string; cardId: string }> }

async function findOwnedCard(params: Awaited<Params["params"]>, userId: string) {
    if (!(await findOwnedDeck(params.deckId, userId))) return null
    return db.customCard.findFirst({ where: { id: params.cardId, deckId: params.deckId }, select: { id: true } })
}

export async function PATCH(req: NextRequest, props: Params) {
    const params = await props.params
    const userId = await getUserId(req)
    if (!userId) return unauthorised()
    try {
        const data = cardUpdateSchema.parse(await req.json())
        if (!(await findOwnedCard(params, userId))) return notFound()
        const card = await db.customCard.update({ where: { id: params.cardId }, data })
        return NextResponse.json({ card })
    } catch (error) {
        return errorResponse(error)
    }
}

export async function DELETE(req: NextRequest, props: Params) {
    const params = await props.params
    const userId = await getUserId(req)
    if (!userId) return unauthorised()
    try {
        if (!(await findOwnedCard(params, userId))) return notFound()
        await db.customCard.delete({ where: { id: params.cardId } })
        return NextResponse.json({ message: "Card deleted" })
    } catch (error) {
        return errorResponse(error)
    }
}
