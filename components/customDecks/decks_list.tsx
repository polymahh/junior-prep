"use client"

import { DeckFormDialog } from "./deck_form_dialog"
import { Button, buttonVariants } from "@/components/ui/button"
import { decksApi } from "@/lib/api/decksApi"
import { deckColor } from "@/lib/deckColors"
import { cn, timeAgo } from "@/lib/utils"
import { CustomDeckSummary } from "@/types/customDeck"
import { useQuery } from "@tanstack/react-query"
import { Layers, Pencil, Play, Plus } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export function DeckCard({ deck }: { deck: CustomDeckSummary }) {
    const color = deckColor(deck.color)
    const mastered = deck.cardCount ? Math.round((deck.masteredCount / deck.cardCount) * 100) : 0

    return (
        <div className="group relative flex flex-col overflow-hidden rounded-xl border bg-secondary/30 transition-colors hover:border-foreground/20">
            <div className={cn("h-1.5 w-full", color.swatch)} />
            <div className="flex grow flex-col gap-4 p-5">
                <div className="flex items-start gap-3">
                    <span
                        className={cn(
                            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border",
                            color.soft,
                            color.border,
                        )}
                    >
                        <Layers className={cn("h-5 w-5", color.text)} />
                    </span>
                    <div className="min-w-0">
                        <Link
                            href={`/dashboard/custom/${deck.id}`}
                            className="line-clamp-1 font-semibold after:absolute after:inset-0 hover:underline"
                        >
                            {deck.name}
                        </Link>
                        <p className="text-xs text-muted-foreground">
                            {deck.lastStudied ? `Studied ${timeAgo(new Date(deck.lastStudied))}` : "Not studied yet"}
                        </p>
                    </div>
                </div>

                <p className="line-clamp-2 min-h-[2.5rem] text-sm text-muted-foreground">
                    {deck.description || "No description"}
                </p>

                <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between text-xs">
                        <span className="text-muted-foreground">
                            {deck.cardCount} {deck.cardCount === 1 ? "card" : "cards"}
                            {deck.cardCount > 0 && <> · {mastered}% known</>}
                        </span>
                        {deck.dueCount > 0 ? (
                            <span className="rounded-full bg-again/20 px-2 py-0.5 font-medium text-again">
                                {deck.dueCount} due
                            </span>
                        ) : deck.cardCount > 0 ? (
                            <span className="rounded-full bg-easy/20 px-2 py-0.5 font-medium text-easy">
                                All caught up
                            </span>
                        ) : null}
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
                        <div className={cn("h-full rounded-full", color.swatch)} style={{ width: `${mastered}%` }} />
                    </div>
                </div>

                {/* buttons sit above the card-wide link */}
                <div className="relative z-10 mt-auto flex gap-2">
                    {deck.cardCount > 0 ? (
                        <Link
                            href={`/dashboard/custom/${deck.id}/practice`}
                            className={buttonVariants({ size: "sm", className: "flex-1 gap-2 rounded-lg" })}
                        >
                            <Play className="h-4 w-4" />
                            Practice
                        </Link>
                    ) : (
                        <Link
                            href={`/dashboard/custom/${deck.id}`}
                            className={buttonVariants({ size: "sm", className: "flex-1 gap-2 rounded-lg" })}
                        >
                            <Plus className="h-4 w-4" />
                            Add cards
                        </Link>
                    )}
                    <Link
                        href={`/dashboard/custom/${deck.id}`}
                        className={buttonVariants({ size: "sm", variant: "outline", className: "gap-2 rounded-lg" })}
                    >
                        <Pencil className="h-4 w-4" />
                        Edit
                    </Link>
                </div>
            </div>
        </div>
    )
}

function EmptyState() {
    const router = useRouter()
    return (
        <div className="flex flex-col items-center gap-5 rounded-2xl border border-dashed px-6 py-16 text-center">
            <div className="relative h-20 w-28">
                <div className="absolute inset-x-4 top-0 h-16 -rotate-6 rounded-lg border bg-secondary/40" />
                <div className="absolute inset-x-2 top-1 h-16 rotate-3 rounded-lg border bg-secondary/70" />
                <div className="absolute inset-x-0 top-2 flex h-16 items-center justify-center rounded-lg border bg-secondary">
                    <Layers className="h-6 w-6 text-violet-500" />
                </div>
            </div>
            <div className="flex max-w-md flex-col gap-2">
                <h2 className="text-xl font-semibold">Make your own flashcards</h2>
                <p className="text-sm text-muted-foreground">
                    Turn the things you keep forgetting into a deck: interview questions from your own prep, notes from
                    a course, or tricky bits of your stack. They come back for review just like the built-in decks.
                </p>
            </div>
            <DeckFormDialog
                onSaved={deck => router.push(`/dashboard/custom/${deck.id}`)}
                trigger={
                    <Button className="gap-2 rounded-lg">
                        <Plus className="h-4 w-4" />
                        Create your first deck
                    </Button>
                }
            />
        </div>
    )
}

export function DecksList() {
    const router = useRouter()
    const { data: decks, isLoading, isError, refetch } = useQuery({ queryKey: ["decks"], queryFn: decksApi.list })

    const totalDue = decks?.reduce((sum, deck) => sum + deck.dueCount, 0) ?? 0

    return (
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 py-2 md:py-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-bold tracking-tight">Your decks</h1>
                    <p className="text-sm text-muted-foreground">
                        {decks?.length
                            ? totalDue
                                ? `${totalDue} ${totalDue === 1 ? "card is" : "cards are"} due for review.`
                                : "You're all caught up. Nice."
                            : "Flashcards you write yourself, reviewed with spaced repetition."}
                    </p>
                </div>
                {!!decks?.length && (
                    <DeckFormDialog
                        onSaved={deck => router.push(`/dashboard/custom/${deck.id}`)}
                        trigger={
                            <Button className="gap-2 rounded-lg">
                                <Plus className="h-4 w-4" />
                                New deck
                            </Button>
                        }
                    />
                )}
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {[0, 1, 2].map(i => (
                        <div key={i} className="h-60 animate-pulse rounded-xl border bg-secondary/30" />
                    ))}
                </div>
            ) : isError ? (
                <div className="flex flex-col items-center gap-3 rounded-xl border py-16 text-center">
                    <p className="text-muted-foreground">We couldn&apos;t load your decks.</p>
                    <Button variant="outline" size="sm" onClick={() => refetch()}>
                        Try again
                    </Button>
                </div>
            ) : decks?.length ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {decks.map(deck => (
                        <DeckCard key={deck.id} deck={deck} />
                    ))}
                </div>
            ) : (
                <EmptyState />
            )}
        </div>
    )
}
