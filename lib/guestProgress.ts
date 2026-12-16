import { FlashcardResponse } from "@/types/flashcard"

// Progress for visitors without an account, kept in this browser only.
export type GuestAnswer = {
    response: FlashcardResponse
    easeFactor: number
    interval: number
    lastReviewed: string
}

type GuestProgress = Record<string, GuestAnswer>

const storageKey = (language: string) => `guest_progress_${language}`

export function getGuestProgress(language: string): GuestProgress {
    if (typeof window === "undefined") return {}
    try {
        return JSON.parse(localStorage.getItem(storageKey(language)) || "{}")
    } catch {
        return {}
    }
}

export function saveGuestAnswer(language: string, flashcardId: number, answer: GuestAnswer) {
    if (typeof window === "undefined") return
    const progress = getGuestProgress(language)
    progress[flashcardId] = answer
    try {
        localStorage.setItem(storageKey(language), JSON.stringify(progress))
    } catch {
        // storage full or blocked: progress just won't persist across reloads
    }
}
