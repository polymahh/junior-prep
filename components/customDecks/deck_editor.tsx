"use client"

import { DeckFormDialog } from "./deck_form_dialog"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/use-toast"
import { apiErrorMessage, decksApi } from "@/lib/api/decksApi"
import { deckColor } from "@/lib/deckColors"
import { cn } from "@/lib/utils"
import { DECK_LIMITS, cardSchema } from "@/lib/validators/customDecks"
import { CustomCard, CustomDeckWithCards } from "@/types/customDeck"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ArrowLeft, Layers, Loader2, Pencil, Play, Plus, Search, Trash2, X } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import React, { useMemo, useRef, useState } from "react"

const DAY = 24 * 60 * 60 * 1000

function reviewStatus(card: CustomCard) {
    if (!card.lastReviewed) return { label: "New", className: "bg-secondary text-muted-foreground" }
    const next = new Date(card.lastReviewed).getTime() + card.interval * DAY
    const days = Math.ceil((next - Date.now()) / DAY)
    if (days <= 0) return { label: "Due", className: "bg-again/20 text-again" }
    return { label: `In ${days}d`, className: "bg-easy/20 text-easy" }
}

const responseDot: Record<string, string> = {
    again: "bg-again",
    hard: "bg-hard",
    good: "bg-good",
    easy: "bg-easy",
}

// Ctrl/Cmd+Enter submits from either field; Escape cancels where that makes sense.
function useSubmitShortcut(onSubmit: () => void, onCancel?: () => void) {
    return (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault()
            onSubmit()
        } else if (e.key === "Escape" && onCancel) {
            e.preventDefault()
            onCancel()
        }
    }
}

function CharCount({ value, max }: { value: string; max: number }) {
    if (value.length < max * 0.8) return null
    return (
        <span className={cn("text-xs", value.length >= max ? "text-again" : "text-muted-foreground")}>
            {value.length}/{max}
        </span>
    )
}

function CardComposer({ deckId, disabled }: { deckId: string; disabled: boolean }) {
    const [question, setQuestion] = useState("")
    const [answer, setAnswer] = useState("")
    const [error, setError] = useState<string | null>(null)
    const questionRef = useRef<HTMLTextAreaElement>(null)
    const queryClient = useQueryClient()

    const { mutate, isPending } = useMutation({
        mutationFn: (input: { question: string; answer: string }) => decksApi.addCard(deckId, input),
        onSuccess: card => {
            queryClient.setQueryData<CustomDeckWithCards>(["deck", deckId], deck =>
                deck ? { ...deck, cards: [card, ...deck.cards] } : deck,
            )
            queryClient.invalidateQueries({ queryKey: ["decks"] })
            setQuestion("")
            setAnswer("")
            questionRef.current?.focus()
        },
        onError: err => setError(apiErrorMessage(err)),
    })

    const submit = () => {
        if (isPending) return
        const parsed = cardSchema.safeParse({ question, answer })
        if (!parsed.success) {
            setError(parsed.error.issues[0]?.message ?? "Check the card")
            return
        }
        setError(null)
        mutate(parsed.data)
    }
    const onKeyDown = useSubmitShortcut(submit)

    return (
        <form
            onSubmit={e => {
                e.preventDefault()
                submit()
            }}
            className="flex flex-col gap-3 rounded-xl border bg-secondary/30 p-4"
        >
            <div className="flex items-center justify-between">
                <h2 className="font-semibold">Add a card</h2>
                <span className="hidden text-xs text-muted-foreground sm:inline">
                    <kbd className="rounded border px-1 font-mono">Ctrl</kbd> +{" "}
                    <kbd className="rounded border px-1 font-mono">Enter</kbd> to add
                </span>
            </div>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <label className="flex flex-col gap-1.5">
                    <span className="flex items-center justify-between text-xs font-medium text-again">
                        Question
                        <CharCount value={question} max={DECK_LIMITS.question} />
                    </span>
                    <Textarea
                        ref={questionRef}
                        value={question}
                        maxLength={DECK_LIMITS.question}
                        onChange={e => setQuestion(e.target.value)}
                        onKeyDown={onKeyDown}
                        rows={4}
                        disabled={disabled}
                        placeholder="What does the useEffect cleanup function do?"
                        className="resize-y bg-background"
                    />
                </label>
                <label className="flex flex-col gap-1.5">
                    <span className="flex items-center justify-between text-xs font-medium text-easy">
                        Answer
                        <CharCount value={answer} max={DECK_LIMITS.answer} />
                    </span>
                    <Textarea
                        value={answer}
                        maxLength={DECK_LIMITS.answer}
                        onChange={e => setAnswer(e.target.value)}
                        onKeyDown={onKeyDown}
                        rows={4}
                        disabled={disabled}
                        placeholder="It runs before the effect runs again and when the component unmounts..."
                        className="resize-y bg-background"
                    />
                </label>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p role="alert" className="text-sm text-again">
                    {error}
                </p>
                <Button type="submit" disabled={isPending || disabled} className="ml-auto gap-2 rounded-lg">
                    {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                    Add card
                </Button>
            </div>
        </form>
    )
}

function CardRow({ card, index, deckId }: { card: CustomCard; index: number; deckId: string }) {
    const [editing, setEditing] = useState(false)
    const [confirmDelete, setConfirmDelete] = useState(false)
    const [question, setQuestion] = useState(card.question)
    const [answer, setAnswer] = useState(card.answer)
    const [error, setError] = useState<string | null>(null)
    const queryClient = useQueryClient()
    const status = reviewStatus(card)

    const replaceCards = (update: (cards: CustomCard[]) => CustomCard[]) =>
        queryClient.setQueryData<CustomDeckWithCards>(["deck", deckId], deck =>
            deck ? { ...deck, cards: update(deck.cards) } : deck,
        )

    const save = useMutation({
        mutationFn: (input: { question: string; answer: string }) => decksApi.updateCard(deckId, card.id, input),
        onSuccess: updated => {
            replaceCards(cards => cards.map(c => (c.id === updated.id ? updated : c)))
            setEditing(false)
        },
        onError: err => setError(apiErrorMessage(err)),
    })

    const remove = useMutation({
        mutationFn: () => decksApi.removeCard(deckId, card.id),
        onSuccess: () => {
            replaceCards(cards => cards.filter(c => c.id !== card.id))
            queryClient.invalidateQueries({ queryKey: ["decks"] })
        },
        onError: err => {
            setConfirmDelete(false)
            toast({ title: "Couldn't delete the card", description: apiErrorMessage(err), variant: "destructive" })
        },
    })

    const startEdit = () => {
        setQuestion(card.question)
        setAnswer(card.answer)
        setError(null)
        setEditing(true)
    }
    const submit = () => {
        const parsed = cardSchema.safeParse({ question, answer })
        if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Check the card")
        save.mutate(parsed.data)
    }
    const onKeyDown = useSubmitShortcut(submit, () => setEditing(false))

    if (editing) {
        return (
            <li className="flex flex-col gap-3 rounded-xl border border-foreground/20 bg-secondary/40 p-4">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <Textarea
                        autoFocus
                        aria-label="Question"
                        value={question}
                        maxLength={DECK_LIMITS.question}
                        onChange={e => setQuestion(e.target.value)}
                        onKeyDown={onKeyDown}
                        rows={3}
                        className="bg-background"
                    />
                    <Textarea
                        aria-label="Answer"
                        value={answer}
                        maxLength={DECK_LIMITS.answer}
                        onChange={e => setAnswer(e.target.value)}
                        onKeyDown={onKeyDown}
                        rows={3}
                        className="bg-background"
                    />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm text-again">{error}</p>
                    <Button variant="ghost" size="sm" className="ml-auto" onClick={() => setEditing(false)}>
                        Cancel
                    </Button>
                    <Button size="sm" className="gap-2" disabled={save.isPending} onClick={submit}>
                        {save.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                        Save
                    </Button>
                </div>
            </li>
        )
    }

    return (
        <li
            className={cn(
                "group grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-xl border p-4 transition-colors hover:bg-secondary/30 md:grid-cols-[auto_1fr_1fr_auto]",
                remove.isPending && "opacity-50",
            )}
        >
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-secondary text-xs tabular-nums text-muted-foreground">
                {index + 1}
            </span>
            <p className="whitespace-pre-wrap font-medium">{card.question}</p>
            <p className="col-start-2 whitespace-pre-wrap text-sm text-muted-foreground md:col-start-3">
                {card.answer}
            </p>
            <div className="col-start-2 flex items-start justify-between gap-2 md:col-start-4 md:row-start-1 md:flex-col md:items-end">
                <span
                    className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs",
                        status.className,
                    )}
                >
                    {card.response && <span className={cn("h-1.5 w-1.5 rounded-full", responseDot[card.response])} />}
                    {status.label}
                </span>
                {confirmDelete ? (
                    <div className="flex items-center gap-1">
                        <span className="text-xs text-muted-foreground">Delete?</span>
                        <Button
                            size="sm"
                            variant="destructive"
                            className="h-7 px-2"
                            disabled={remove.isPending}
                            onClick={() => remove.mutate()}
                        >
                            Yes
                        </Button>
                        <Button size="sm" variant="ghost" className="h-7 px-2" onClick={() => setConfirmDelete(false)}>
                            No
                        </Button>
                    </div>
                ) : (
                    <div className="flex gap-1 opacity-100 transition-opacity md:opacity-0 md:focus-within:opacity-100 md:group-hover:opacity-100">
                        <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7"
                            aria-label="Edit card"
                            onClick={startEdit}
                        >
                            <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 hover:text-again"
                            aria-label="Delete card"
                            onClick={() => setConfirmDelete(true)}
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                    </div>
                )}
            </div>
        </li>
    )
}

function DeleteDeckButton({ deck }: { deck: CustomDeckWithCards }) {
    const router = useRouter()
    const queryClient = useQueryClient()
    const { mutate, isPending } = useMutation({
        mutationFn: () => decksApi.remove(deck.id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["decks"] })
            queryClient.removeQueries({ queryKey: ["deck", deck.id] })
            toast({ title: `"${deck.name}" deleted` })
            router.push("/dashboard/custom")
        },
        onError: err =>
            toast({ title: "Couldn't delete the deck", description: apiErrorMessage(err), variant: "destructive" }),
    })

    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" className="hover:text-again" aria-label="Delete deck">
                    <Trash2 className="h-4 w-4" />
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Delete &quot;{deck.name}&quot;?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This deletes the deck and its {deck.cards.length} {deck.cards.length === 1 ? "card" : "cards"},
                        including your review progress. This can&apos;t be undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Keep it</AlertDialogCancel>
                    <AlertDialogAction
                        className={buttonVariants({ variant: "destructive" })}
                        disabled={isPending}
                        onClick={e => {
                            e.preventDefault()
                            mutate()
                        }}
                    >
                        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Delete deck
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}

export function DeckEditor({ deckId }: { deckId: string }) {
    const [search, setSearch] = useState("")
    const {
        data: deck,
        isLoading,
        isError,
        error,
    } = useQuery({
        queryKey: ["deck", deckId],
        queryFn: () => decksApi.get(deckId),
    })

    const cards = useMemo(() => {
        const term = search.trim().toLowerCase()
        const all = deck?.cards ?? []
        if (!term) return all
        return all.filter(card => `${card.question}\n${card.answer}`.toLowerCase().includes(term))
    }, [deck?.cards, search])

    if (isLoading)
        return (
            <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 py-4">
                <div className="h-24 animate-pulse rounded-xl bg-secondary/30" />
                <div className="h-48 animate-pulse rounded-xl bg-secondary/30" />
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
    const due = deck.cards.filter(card => reviewStatus(card).label === "Due" || !card.lastReviewed).length
    const known = deck.cards.filter(card => card.response === "good" || card.response === "easy").length
    const full = deck.cards.length >= DECK_LIMITS.cardsPerDeck

    return (
        <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 py-2 md:py-4">
            <Link
                href="/dashboard/custom"
                className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="h-4 w-4" />
                All decks
            </Link>

            <header className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <span
                    className={cn(
                        "flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border",
                        color.soft,
                        color.border,
                    )}
                >
                    <Layers className={cn("h-7 w-7", color.text)} />
                </span>
                <div className="flex min-w-0 grow flex-col gap-1">
                    <h1 className="break-words text-2xl font-bold tracking-tight">{deck.name}</h1>
                    {deck.description && <p className="text-muted-foreground">{deck.description}</p>}
                    <div className="flex flex-wrap gap-2 pt-2 text-xs">
                        <span className="rounded-full border px-2.5 py-1">
                            {deck.cards.length} {deck.cards.length === 1 ? "card" : "cards"}
                        </span>
                        <span className="rounded-full border px-2.5 py-1">
                            <span className="text-again">{due}</span> to review
                        </span>
                        <span className="rounded-full border px-2.5 py-1">
                            <span className="text-easy">{known}</span> known
                        </span>
                    </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                    <DeleteDeckButton deck={deck} />
                    <DeckFormDialog
                        deck={deck}
                        trigger={
                            <Button variant="outline" className="gap-2 rounded-lg">
                                <Pencil className="h-4 w-4" />
                                Edit
                            </Button>
                        }
                    />
                    {deck.cards.length ? (
                        <Link
                            href={`/dashboard/custom/${deck.id}/practice`}
                            className={buttonVariants({ className: "gap-2 rounded-lg" })}
                        >
                            <Play className="h-4 w-4" />
                            Practice
                        </Link>
                    ) : (
                        <Button className="gap-2 rounded-lg" disabled>
                            <Play className="h-4 w-4" />
                            Practice
                        </Button>
                    )}
                </div>
            </header>

            {full ? (
                <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">
                    This deck is full ({DECK_LIMITS.cardsPerDeck} cards). Start a new deck to add more.
                </p>
            ) : (
                <CardComposer deckId={deck.id} disabled={full} />
            )}

            <section className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="font-semibold">
                        Cards{" "}
                        <span className="font-normal text-muted-foreground">
                            {search ? `${cards.length} of ${deck.cards.length}` : deck.cards.length}
                        </span>
                    </h2>
                    {deck.cards.length > 5 && (
                        <div className="relative w-full sm:w-64">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Search cards"
                                className="h-9 pl-9 pr-8"
                            />
                            {search && (
                                <button
                                    aria-label="Clear search"
                                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                    onClick={() => setSearch("")}
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {deck.cards.length === 0 ? (
                    <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                        No cards yet. Write your first question above. Short, specific questions work best.
                    </p>
                ) : cards.length === 0 ? (
                    <p className="p-8 text-center text-sm text-muted-foreground">
                        No cards match &quot;{search}&quot;.
                    </p>
                ) : (
                    <ul className="flex flex-col gap-2">
                        {cards.map(card => (
                            <CardRow
                                key={card.id}
                                card={card}
                                deckId={deck.id}
                                index={deck.cards.length - 1 - deck.cards.indexOf(card)}
                            />
                        ))}
                    </ul>
                )}
            </section>
        </div>
    )
}
