import { DeckEditor } from "@/components/customDecks/deck_editor"

const DeckPage = async ({ params }: { params: Promise<{ deckId: string }> }) => (
    <DeckEditor deckId={(await params).deckId} />
)

export default DeckPage
