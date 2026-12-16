"use client"

import Flashcards, { RatingResult } from "@/components/flashcards/flashcards"
import { buttonVariants } from "@/components/ui/button"
import { toast } from "@/components/ui/use-toast"
import { apiErrorMessage, decksApi } from "@/lib/api/decksApi"
import { deckColor } from "@/lib/deckColors"
import { cn, findIndex } from "@/lib/utils"
import { Flashcard } from "@/types/flashcard"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, Layers, Loader2, Plus } from "lucide-react"
import Link from "next/link"
import { useMemo } from "react"

export function DeckPractice({ deckId }: { deckId: string }) {
    const queryClient = useQueryClient()
    const {
        data: deck,
        isLoading,
        isError,
        error,
    } = useQuery({
        queryKey: ["deck", deckId],
        queryFn: () => decksApi.get(deckId),
    })

    // The player wants the language-deck shape and updates cards in place, so give it its own copies.
    const cards = useMemo<Flashcard[]>(
        () =>
            (deck?.cards ?? []).map(card => ({
                id: card.id,
                question: card.question,
                answer: card.answer,
                UserAnswer: [
                    {
                        response: card.response ?? "again",
                        easeFactor: card.easeFactor,
                        interval: card.interval,
                        lastReviewed: card.lastReviewed ?? new Date(),
                    },
                ],
            })),
        // only rebuild when a different deck loads, not after every saved review
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [deck?.id],
    )

    const { mutate } = useMutation({
        mutationFn: ({ cardId, result }: { cardId: string; result: RatingResult }) =>
            decksApi.review(deckId, cardId, {
                response: result.response,
                easeFactor: result.easeFactor,
                interval: result.interval,
                time: localStorage.getItem("timeSpent")?.split(",")[1] || undefined,
            }),
        onSuccess: () => {
            // mark the editor's copy stale without refetching mid-session
            queryClient.invalidateQueries({ queryKey: ["deck", deckId], refetchType: "none" })
            queryClient.invalidateQueries({ queryKey: ["decks"] })
            queryClient.invalidateQueries({ queryKey: ["seven_days_activity"] })
        },
        onError: err =>
            toast({ title: "Your answer wasn't saved", description: apiErrorMessage(err), variant: "destructive" }),
    })

    if (isLoading)
        return (
            <div className="flex grow items-center justify-center gap-2 py-24 text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin" />
                Loading your deck...
            </div>
        )

    if (isError || !deck)
        return (
            <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-24 text-center">
                <p className="font-semibold">This deck doesn&apos;t exist</p>
                <p className="text-sm text-muted-foreground">{apiErrorMessage(error)}</p>
                <Link href="/dashboard/custom" className={buttonVariants({ variant: "outline", size: "sm" })}>
                    Back to your decks
                </Link>
            </div>
        )

    const color = deckColor(deck.color)

    return (
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 py-2 md:py-6">
            <div className="flex items-center justify-between gap-3">
                <Link
                    href={`/dashboard/custom/${deck.id}`}
                    className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Edit deck
                </Link>
                <span className="inline-flex min-w-0 items-center gap-2 text-sm font-medium">
                    <Layers className={cn("h-4 w-4 shrink-0", color.text)} />
                    <span className="truncate">{deck.name}</span>
                </span>
            </div>

            {cards.length ? (
                <Flashcards
                    key={deck.id}
                    flashcards={cards}
                    initialIndex={findIndex(cards)}
                    label={deck.name}
                    onRate={(card, result) => mutate({ cardId: String(card.id), result })}
                />
            ) : (
                <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed px-6 py-16 text-center">
                    <p className="font-semibold">This deck has no cards yet</p>
                    <p className="text-sm text-muted-foreground">
                        Add a few questions first, then come back to practice.
                    </p>
                    <Link href={`/dashboard/custom/${deck.id}`} className={buttonVariants({ className: "gap-2" })}>
                        <Plus className="h-4 w-4" />
                        Add cards
                    </Link>
                </div>
            )}
        </div>
    )
}
