"use client"

import { buttonVariants } from "@/components/ui/button"
import { decksApi } from "@/lib/api/decksApi"
import { deckColor } from "@/lib/deckColors"
import { cn } from "@/lib/utils"
import { useQuery } from "@tanstack/react-query"
import { ArrowRight, Layers, Plus } from "lucide-react"
import Link from "next/link"

// Dashboard card: the decks with the most cards waiting for review.
export function DecksWidget() {
    const { data: decks, isLoading } = useQuery({ queryKey: ["decks"], queryFn: decksApi.list })
    const top = [...(decks ?? [])].sort((a, b) => b.dueCount - a.dueCount).slice(0, 5)

    return (
        <div className="flex h-full flex-col gap-3 rounded-lg border p-4">
            <div className="flex items-center justify-between border-b pb-2">
                <span className="text-lg font-semibold">Custom cards</span>
                <Link href="/dashboard/custom" className="text-xs text-muted-foreground hover:text-foreground">
                    See all
                </Link>
            </div>

            {isLoading ? (
                <div className="flex flex-col gap-2">
                    {[0, 1, 2].map(i => (
                        <div key={i} className="h-14 animate-pulse rounded-lg bg-secondary/40" />
                    ))}
                </div>
            ) : top.length ? (
                <ul className="flex flex-col gap-1">
                    {top.map(deck => {
                        const color = deckColor(deck.color)
                        return (
                            <li key={deck.id}>
                                <Link
                                    href={
                                        deck.cardCount
                                            ? `/dashboard/custom/${deck.id}/practice`
                                            : `/dashboard/custom/${deck.id}`
                                    }
                                    className="group flex items-center gap-3 rounded-lg p-2 hover:bg-secondary/50"
                                >
                                    <span
                                        className={cn(
                                            "flex h-9 w-9 shrink-0 items-center justify-center rounded-md",
                                            color.soft,
                                        )}
                                    >
                                        <Layers className={cn("h-4 w-4", color.text)} />
                                    </span>
                                    <span className="min-w-0 grow">
                                        <span className="block truncate text-sm font-medium">{deck.name}</span>
                                        <span className="block text-xs text-muted-foreground">
                                            {deck.cardCount} {deck.cardCount === 1 ? "card" : "cards"}
                                        </span>
                                    </span>
                                    {deck.dueCount > 0 ? (
                                        <span className="rounded-full bg-again/20 px-2 py-0.5 text-xs font-medium text-again">
                                            {deck.dueCount} due
                                        </span>
                                    ) : (
                                        <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                                    )}
                                </Link>
                            </li>
                        )
                    })}
                </ul>
            ) : (
                <div className="flex grow flex-col items-center justify-center gap-3 py-6 text-center">
                    <Layers className="h-8 w-8 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">Write your own flashcards and practice them here.</p>
                </div>
            )}

            <Link
                href="/dashboard/custom"
                className={buttonVariants({ variant: "outline", size: "sm", className: "mt-auto gap-2 rounded-lg" })}
            >
                <Plus className="h-4 w-4" />
                {top.length ? "Manage decks" : "Create a deck"}
            </Link>
        </div>
    )
}
