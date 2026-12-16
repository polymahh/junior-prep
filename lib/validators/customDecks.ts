import { DECK_COLOR_KEYS } from "@/lib/deckColors"
import * as z from "zod"

export const DECK_LIMITS = {
    decksPerUser: 50,
    cardsPerDeck: 500,
    name: 60,
    description: 200,
    question: 500,
    answer: 2000,
}

export const deckSchema = z.object({
    name: z
        .string()
        .trim()
        .min(1, "Give your deck a name")
        .max(DECK_LIMITS.name, `Keep it under ${DECK_LIMITS.name} characters`),
    description: z
        .string()
        .trim()
        .max(DECK_LIMITS.description, `Keep it under ${DECK_LIMITS.description} characters`)
        .optional(),
    color: z.enum(DECK_COLOR_KEYS).default("violet"),
})
export const deckUpdateSchema = deckSchema.partial()
export type DeckInput = z.infer<typeof deckSchema>

export const cardSchema = z.object({
    question: z
        .string()
        .trim()
        .min(1, "Write a question")
        .max(DECK_LIMITS.question, `Keep the question under ${DECK_LIMITS.question} characters`),
    answer: z
        .string()
        .trim()
        .min(1, "Write an answer")
        .max(DECK_LIMITS.answer, `Keep the answer under ${DECK_LIMITS.answer} characters`),
})
export const cardUpdateSchema = cardSchema.partial()
export type CardInput = z.infer<typeof cardSchema>

export const reviewSchema = z.object({
    response: z.enum(["again", "hard", "good", "easy"]),
    easeFactor: z.number().min(1.3).max(10),
    interval: z.number().min(0).max(36500),
    time: z.string().optional(),
})
export type ReviewInput = z.infer<typeof reviewSchema>
