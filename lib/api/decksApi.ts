import { axios } from "../axios"
import { CardInput, DeckInput, ReviewInput } from "../validators/customDecks"
import { CustomCard, CustomDeck, CustomDeckSummary, CustomDeckWithCards } from "@/types/customDeck"
import { isAxiosError } from "axios"

export const decksApi = {
    list: async (): Promise<CustomDeckSummary[]> => (await axios.get("/api/decks")).data.decks,
    get: async (deckId: string): Promise<CustomDeckWithCards> => (await axios.get(`/api/decks/${deckId}`)).data.deck,
    create: async (deck: DeckInput): Promise<CustomDeck> => (await axios.post("/api/decks", deck)).data.deck,
    update: async (deckId: string, deck: Partial<DeckInput>): Promise<CustomDeck> =>
        (await axios.patch(`/api/decks/${deckId}`, deck)).data.deck,
    remove: async (deckId: string) => (await axios.delete(`/api/decks/${deckId}`)).data,

    addCard: async (deckId: string, card: CardInput): Promise<CustomCard> =>
        (await axios.post(`/api/decks/${deckId}/cards`, card)).data.card,
    updateCard: async (deckId: string, cardId: string, card: Partial<CardInput>): Promise<CustomCard> =>
        (await axios.patch(`/api/decks/${deckId}/cards/${cardId}`, card)).data.card,
    removeCard: async (deckId: string, cardId: string) =>
        (await axios.delete(`/api/decks/${deckId}/cards/${cardId}`)).data,
    review: async (deckId: string, cardId: string, review: ReviewInput) =>
        (await axios.post(`/api/decks/${deckId}/cards/${cardId}/review`, review)).data,
}

// The API answers with { message } on errors; fall back to something readable otherwise.
export function apiErrorMessage(error: unknown) {
    if (isAxiosError(error)) return error.response?.data?.message ?? "Couldn't reach the server. Try again."
    return "Something went wrong. Try again."
}
