"use client"

import Flashcards, { RatingResult } from "./flashcards"
import GuestBanner from "./guest_banner"
import { queryClient } from "@/components/providers"
import { toast } from "@/components/ui/use-toast"
import { flashcardsApi } from "@/lib/api/flashcardsApi"
import { getGuestProgress, saveGuestAnswer } from "@/lib/guestProgress"
import { findIndex } from "@/lib/utils"
import { userAnswerType } from "@/lib/validators/user_answer"
import { Flashcard } from "@/types/flashcard"
import { useMutation, useQuery } from "@tanstack/react-query"
import { Loader2 } from "lucide-react"
import { useSession } from "next-auth/react"
import React from "react"

const topicLabels: Record<string, string> = {
    javascript: "JavaScript",
    react: "React",
    html_css: "HTML & CSS",
    ui_ux: "UI / UX",
    nodejs: "Node.js",
}

function LanguageFlashcards({ language }: { language: string }) {
    const { status } = useSession()
    const isGuest = status === "unauthenticated"

    const { mutate } = useMutation({
        mutationKey: [`${language}_flashcards`],
        mutationFn: (answer: userAnswerType) => flashcardsApi.sendAnswer(answer),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["seven_days_activity"] }),
        onError: () =>
            toast({
                title: "Your answer wasn't saved",
                description: "Check your connection and reload the page.",
                variant: "destructive",
            }),
    })

    const saveRating = (card: Flashcard, result: RatingResult) => {
        if (isGuest) {
            saveGuestAnswer(language, Number(card.id), result)
            return
        }
        mutate({
            time: localStorage.getItem("timeSpent")?.split(",")[1] || "",
            answer: {
                flashcardId: Number(card.id),
                easeFactor: result.easeFactor,
                interval: result.interval,
                response: result.response,
                languageName: language,
            },
        })
    }

    const { data, isLoading, isError, refetch } = useQuery({
        queryKey: [`${language}_flashcards`],
        enabled: status !== "loading",
        queryFn: async () => {
            const result = await flashcardsApi.getFlashcards(language)
            const guestProgress = isGuest ? getGuestProgress(language) : {}
            const cards: Flashcard[] = result?.flashcards?.Flashcard ?? []
            return cards.map(question => {
                if (question.UserAnswer?.length) return question

                const saved = guestProgress[question.id]
                return {
                    ...question,
                    UserAnswer: [
                        saved
                            ? { ...saved, lastReviewed: new Date(saved.lastReviewed) }
                            : {
                                  response: "again",
                                  easeFactor: 1.3,
                                  interval: 1,
                                  lastReviewed: new Date(),
                              },
                    ],
                } as Flashcard
            })
        },
    })

    if (isLoading || status === "loading")
        return (
            <div className="flex grow items-center justify-center gap-2 py-24 text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Loading flashcards...</span>
            </div>
        )

    if (isError)
        return (
            <div className="flex grow flex-col items-center justify-center gap-3 py-24 text-center">
                <p className="text-muted-foreground">We couldn&apos;t load these flashcards.</p>
                <button className="text-sm underline underline-offset-4" onClick={() => refetch()}>
                    Try again
                </button>
            </div>
        )

    if (!data?.length)
        return (
            <div className="flex grow items-center justify-center py-24 text-muted-foreground">
                No flashcards for this topic yet.
            </div>
        )

    const initialIndex = findIndex(data)
    return (
        <>
            {isGuest && <GuestBanner />}
            <Flashcards
                flashcards={data}
                initialIndex={initialIndex}
                label={topicLabels[language] ?? language}
                onRate={saveRating}
                isGuest={isGuest}
            />
        </>
    )
}

export default LanguageFlashcards
