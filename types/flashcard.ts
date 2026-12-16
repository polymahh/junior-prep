import { UserAnswer } from "@prisma/client"

export type FlashcardResponse = "again" | "hard" | "good" | "easy"

export interface Flashcard {
  // number for the built-in language decks, string (cuid) for custom decks
  id: number | string
  question: string
  answer: string
  UserAnswer: {
    easeFactor: number
    interval: number
    lastReviewed: Date | string
    response?: FlashcardResponse // Optional property for user's response
  }[]
}

export interface UserAnswerWithTime {
  time: string
  answer: Omit<UserAnswer, "userId" | "createdAt" | "lastReviewed">
}
