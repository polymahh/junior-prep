"use client"

import { queryClient } from "../providers"
import { toast } from "../ui/use-toast"
import HowItWorks from "./how_it_works"
import LanguageInfo from "./language-info"
import { Timer } from "./time_tracker"
import { flashcardsApi } from "@/lib/api/flashcardsApi"
import { saveGuestAnswer } from "@/lib/guestProgress"
import { cn, findIndex, shuffleArray } from "@/lib/utils"
import { userAnswerType } from "@/lib/validators/user_answer"
import { Flashcard, FlashcardResponse } from "@/types/flashcard"
import { useMutation } from "@tanstack/react-query"
import { Check, CheckCheck, CircleAlert, Eye, RotateCcw, X } from "lucide-react"
import React, { useEffect, useRef, useState } from "react"

const ratings: {
    response: FlashcardResponse
    label: string
    hint: string
    icon: typeof X
    className: string
    iconClassName: string
}[] = [
    {
        response: "again",
        label: "Again",
        hint: "Couldn't recall",
        icon: X,
        className: "border-again/50 bg-again/10 hover:bg-again/20",
        iconClassName: "text-again",
    },
    {
        response: "hard",
        label: "Hard",
        hint: "Struggled",
        icon: CircleAlert,
        className: "border-hard/60 bg-hard/10 hover:bg-hard/25",
        iconClassName: "text-hard dark:text-fuchsia-400",
    },
    {
        response: "good",
        label: "Good",
        hint: "Some effort",
        icon: Check,
        className: "border-good/50 bg-good/10 hover:bg-good/20",
        iconClassName: "text-good",
    },
    {
        response: "easy",
        label: "Easy",
        hint: "Instant",
        icon: CheckCheck,
        className: "border-easy/50 bg-easy/10 hover:bg-easy/20",
        iconClassName: "text-easy",
    },
]

const topicLabels: Record<string, string> = {
    javascript: "JavaScript",
    react: "React",
    html_css: "HTML & CSS",
    ui_ux: "UI / UX",
    nodejs: "Node.js",
}

function Kbd({ children }: { children: React.ReactNode }) {
    return (
        <kbd className="hidden rounded border bg-background/60 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline-block">
            {children}
        </kbd>
    )
}

function Flashcards({
    flashcards,
    initialIndex,
    language,
    isGuest = false,
}: {
    flashcards: Flashcard[]
    initialIndex: number
    language: string
    isGuest?: boolean
}) {
    const [activeFlashcard, setActiveFlashcard] = useState<Flashcard>(flashcards[initialIndex])
    const [revealed, setRevealed] = useState(false)
    // bumps on every answer: remounts the card (no flip-back that would flash the next answer)
    // and re-renders the counters even if the same card comes up again
    const [round, setRound] = useState(0)

    const { mutate } = useMutation({
        mutationKey: [`${language}_flashcards`],
        mutationFn: async (answer: userAnswerType) => {
            const data = await flashcardsApi.sendAnswer(answer)
            return data
        },
    })

    const handleResponse = (response: FlashcardResponse) => {
        const currentFlashcard: any = activeFlashcard
        const now = new Date().getTime()

        const intervalInDays = Math.ceil(
            (now - new Date(currentFlashcard.UserAnswer[0].lastReviewed).getTime()) / (1000 * 60 * 60 * 24),
        ) // Calculate interval in days

        // Update the ease factor and interval based on the user's response
        switch (response) {
            case "again":
                currentFlashcard.UserAnswer[0].easeFactor = Math.max(
                    1.3,
                    currentFlashcard.UserAnswer[0].easeFactor - 0.2,
                )
                currentFlashcard.UserAnswer[0].interval = 1
                break
            case "hard":
                currentFlashcard.UserAnswer[0].easeFactor = Math.max(
                    1.3,
                    currentFlashcard.UserAnswer[0].easeFactor - 0.15,
                )
                // Keep interval unchanged or slightly decrease it
                break
            case "good":
                // Maintain ease factor
                currentFlashcard.UserAnswer[0].interval = intervalInDays * currentFlashcard.UserAnswer[0].easeFactor
                break
            case "easy":
                currentFlashcard.UserAnswer[0].easeFactor += 0.15
                currentFlashcard.UserAnswer[0].interval = intervalInDays * currentFlashcard.UserAnswer[0].easeFactor

                break
            default:
                console.error("Invalid user response.")
                return
        }
        currentFlashcard.UserAnswer[0].response = response
        currentFlashcard.UserAnswer[0].lastReviewed = new Date().toISOString()
        // let newFlashcards: Flashcard[] = [...flashcards]
        let newFlashcards: Flashcard[] = flashcards
        let shuffledFlashcards = shuffleArray(newFlashcards)
        let nextIndex = findIndex(shuffledFlashcards)

        if (isGuest) {
            saveGuestAnswer(language, currentFlashcard.id, {
                response,
                easeFactor: currentFlashcard.UserAnswer[0].easeFactor,
                interval: currentFlashcard.UserAnswer[0].interval,
                lastReviewed: currentFlashcard.UserAnswer[0].lastReviewed,
            })
        } else {
            mutate(
                {
                    time: localStorage.getItem("timeSpent")?.split(",")[1] || "",
                    answer: {
                        flashcardId: currentFlashcard.id,
                        easeFactor: currentFlashcard.UserAnswer[0].easeFactor,
                        interval: currentFlashcard.UserAnswer[0].interval,
                        response: response,
                        languageName: language,
                    },
                },
                {
                    onSuccess: () => {
                        queryClient.setQueryData([`${language}_flashcards`], () => newFlashcards)
                        queryClient.invalidateQueries({
                            queryKey: ["seven_days_activity"],
                        })
                    },
                    onError: () => {
                        toast({
                            title: "Something went Wrong!",
                            description: "Please reload Page!",
                            variant: "destructive",
                        })
                    },
                },
            )
        }
        // card will optimisticly be changed without confirming the server success
        setActiveFlashcard(shuffledFlashcards[nextIndex])
        setRound(n => n + 1)
        setRevealed(false)
    }

    // keyboard: Space/Enter flips the card, 1-4 rate it once the answer is showing
    const keyHandler = useRef<(_e: KeyboardEvent) => void>()
    keyHandler.current = (e: KeyboardEvent) => {
        const target = e.target as HTMLElement
        if (target.closest("input, textarea, [contenteditable=true]") || e.metaKey || e.ctrlKey || e.altKey) return
        if (e.key === " " || e.key === "Enter") {
            if (target.closest("button, a")) return
            e.preventDefault()
            setRevealed(r => !r)
        } else if (revealed && ["1", "2", "3", "4"].includes(e.key)) {
            handleResponse(ratings[Number(e.key) - 1].response)
        }
    }
    useEffect(() => {
        const listener = (e: KeyboardEvent) => keyHandler.current?.(e)
        window.addEventListener("keydown", listener)
        return () => window.removeEventListener("keydown", listener)
    }, [])

    const face = "[grid-area:1/1] [backface-visibility:hidden] flex flex-col gap-6 rounded-2xl border p-6 sm:p-10"

    return (
        <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <LanguageInfo flashcards={flashcards} />
                <div className="ml-auto flex items-center gap-4">
                    <Timer isGuest={isGuest} />
                    <HowItWorks />
                </div>
            </div>

            <div key={round} className="animate-in fade-in slide-in-from-right-4 duration-300 [perspective:2000px]">
                <div
                    role="button"
                    tabIndex={0}
                    aria-pressed={revealed}
                    aria-label={revealed ? "Show the question" : "Reveal the answer"}
                    onClick={() => setRevealed(r => !r)}
                    className={cn(
                        "group grid cursor-pointer rounded-2xl outline-none transition-transform duration-500 [transform-style:preserve-3d] focus-visible:ring-2 focus-visible:ring-ring",
                        revealed && "[transform:rotateY(180deg)]",
                    )}
                >
                    {/* front: question */}
                    <div
                        className={cn(
                            face,
                            "min-h-[300px] bg-secondary/60 sm:min-h-[360px] group-hover:border-foreground/20",
                        )}
                    >
                        <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="rounded-full bg-again/20 px-3 py-1 font-medium text-again">Question</span>
                            <span className="text-muted-foreground">{topicLabels[language] ?? language}</span>
                        </div>
                        <p className="my-auto text-xl font-semibold leading-snug sm:text-2xl">
                            {activeFlashcard?.question}
                        </p>
                        <p className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Eye className="h-4 w-4" />
                            <span>
                                Think of your answer, then tap the card
                                <span className="hidden sm:inline"> or press Space</span> to reveal it
                            </span>
                        </p>
                    </div>

                    {/* back: answer */}
                    <div
                        className={cn(
                            face,
                            "bg-secondary [transform:rotateY(180deg)] group-hover:border-foreground/20",
                        )}
                    >
                        <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="rounded-full bg-easy/20 px-3 py-1 font-medium text-easy">Answer</span>
                            <span className="text-muted-foreground">{topicLabels[language] ?? language}</span>
                        </div>
                        <div className="my-auto flex flex-col gap-4">
                            <p className="text-sm text-muted-foreground">{activeFlashcard?.question}</p>
                            <p className="text-lg leading-relaxed sm:text-xl">{activeFlashcard?.answer}</p>
                        </div>
                        <p className="flex items-center gap-2 text-xs text-muted-foreground">
                            <RotateCcw className="h-4 w-4" />
                            Tap the card to see the question again
                        </p>
                    </div>
                </div>
            </div>

            <div className="min-h-[68px]">
                {revealed ? (
                    <div className="grid grid-cols-2 gap-2 animate-in fade-in slide-in-from-bottom-2 duration-200 sm:grid-cols-4">
                        <p className="col-span-full text-center text-sm text-muted-foreground">
                            How well did you remember it?
                        </p>
                        {ratings.map((rating, i) => (
                            <button
                                key={rating.response}
                                type="button"
                                onClick={() => handleResponse(rating.response)}
                                className={cn(
                                    "flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                    rating.className,
                                )}
                            >
                                <rating.icon className={cn("h-5 w-5 shrink-0", rating.iconClassName)} />
                                <span className="flex flex-col">
                                    <span className="font-semibold leading-tight">{rating.label}</span>
                                    <span className="text-xs text-muted-foreground">{rating.hint}</span>
                                </span>
                                <span className="ml-auto">
                                    <Kbd>{i + 1}</Kbd>
                                </span>
                            </button>
                        ))}
                    </div>
                ) : (
                    <button
                        type="button"
                        onClick={() => setRevealed(true)}
                        className="group/show flex w-full items-center justify-center gap-3 rounded-xl border border-easy/50 bg-easy/10 p-4 font-semibold transition-colors hover:bg-easy/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <Eye className="h-5 w-5 text-easy" />
                        Show answer
                        <Kbd>Space</Kbd>
                    </button>
                )}
            </div>
        </div>
    )
}

export default Flashcards
