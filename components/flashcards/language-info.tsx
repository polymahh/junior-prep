import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { Flashcard, FlashcardResponse } from "@/types/flashcard"
import React from "react"

const buckets: { response: FlashcardResponse; label: string; dot: string; tip: string }[] = [
    { response: "again", label: "Again", dot: "bg-again", tip: "New, or not recalled last time" },
    { response: "hard", label: "Hard", dot: "bg-hard", tip: "Recalled with a struggle" },
    { response: "good", label: "Good", dot: "bg-good", tip: "Recalled with some effort" },
    { response: "easy", label: "Easy", dot: "bg-easy", tip: "Recalled easily" },
]

function LanguageInfo({ flashcards }: { flashcards: Flashcard[] }) {
    // cheap to recount on every render, and it stays right for guests who never hit the server
    const counts: Record<FlashcardResponse, number> = { again: 0, hard: 0, good: 0, easy: 0 }
    flashcards.forEach(card => {
        counts[card.UserAnswer[0]?.response ?? "again"] += 1
    })

    return (
        <TooltipProvider delayDuration={200}>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2" aria-label="Cards by last rating">
                {buckets.map(bucket => (
                    <Tooltip key={bucket.response}>
                        <TooltipTrigger asChild>
                            <span className="inline-flex cursor-default items-center gap-1.5 rounded-full border bg-secondary/40 px-2.5 py-1 text-xs sm:gap-2 sm:px-3">
                                <span className={cn("h-2 w-2 rounded-full", bucket.dot)} />
                                <span className="text-muted-foreground">{bucket.label}</span>
                                <span className="font-semibold tabular-nums">{counts[bucket.response]}</span>
                            </span>
                        </TooltipTrigger>
                        <TooltipContent>{bucket.tip}</TooltipContent>
                    </Tooltip>
                ))}
            </div>
        </TooltipProvider>
    )
}

export default LanguageInfo
