import { FlashcardResponse } from "./flashcard"

export interface CustomCard {
    id: string
    deckId: string
    question: string
    answer: string
    response: FlashcardResponse | null
    easeFactor: number
    interval: number
    lastReviewed: string | null
    createdAt: string
    updatedAt: string
}

export interface CustomDeck {
    id: string
    name: string
    description: string | null
    color: string
    createdAt: string
    updatedAt: string
}

export interface CustomDeckSummary extends CustomDeck {
    cardCount: number
    dueCount: number
    masteredCount: number
    lastStudied: string | null
}

export interface CustomDeckWithCards extends CustomDeck {
    cards: CustomCard[]
}
