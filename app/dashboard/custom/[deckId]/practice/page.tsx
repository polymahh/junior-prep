import { DeckPractice } from "@/components/customDecks/deck_practice"

const DeckPracticePage = async ({ params }: { params: Promise<{ deckId: string }> }) => (
    <DeckPractice deckId={(await params).deckId} />
)

export default DeckPracticePage
