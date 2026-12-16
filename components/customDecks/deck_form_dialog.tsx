"use client"

import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/use-toast"
import { apiErrorMessage, decksApi } from "@/lib/api/decksApi"
import { DECK_COLORS, DECK_COLOR_KEYS, DeckColor } from "@/lib/deckColors"
import { cn } from "@/lib/utils"
import { DECK_LIMITS, deckSchema } from "@/lib/validators/customDecks"
import { CustomDeck } from "@/types/customDeck"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Check, Loader2 } from "lucide-react"
import React, { useState } from "react"

type Props = {
    trigger: React.ReactNode
    // editing an existing deck when given, creating a new one otherwise
    deck?: CustomDeck
    onSaved?: (deck: CustomDeck) => void
}

export function DeckFormDialog({ trigger, deck, onSaved }: Props) {
    const [open, setOpen] = useState(false)
    const [name, setName] = useState(deck?.name ?? "")
    const [description, setDescription] = useState(deck?.description ?? "")
    const [color, setColor] = useState<DeckColor>((deck?.color as DeckColor) ?? "violet")
    const [error, setError] = useState<string | null>(null)
    const queryClient = useQueryClient()
    const isEdit = !!deck

    const reset = () => {
        setName(deck?.name ?? "")
        setDescription(deck?.description ?? "")
        setColor((deck?.color as DeckColor) ?? "violet")
        setError(null)
    }

    const { mutate, isPending } = useMutation({
        mutationFn: (input: { name: string; description?: string; color: DeckColor }) =>
            isEdit ? decksApi.update(deck.id, input) : decksApi.create(input),
        onSuccess: saved => {
            queryClient.invalidateQueries({ queryKey: ["decks"] })
            if (isEdit) queryClient.invalidateQueries({ queryKey: ["deck", deck.id] })
            toast({
                title: isEdit ? "Deck updated" : `"${saved.name}" created`,
                description: isEdit ? undefined : "Now add a few cards.",
            })
            setOpen(false)
            onSaved?.(saved)
        },
        onError: err => setError(apiErrorMessage(err)),
    })

    const submit = (e: React.FormEvent) => {
        e.preventDefault()
        const parsed = deckSchema.safeParse({ name, description, color })
        if (!parsed.success) {
            setError(parsed.error.issues[0]?.message ?? "Check the form")
            return
        }
        setError(null)
        mutate(parsed.data)
    }

    return (
        <Dialog
            open={open}
            onOpenChange={next => {
                setOpen(next)
                if (next) reset()
            }}
        >
            <DialogTrigger asChild>{trigger}</DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <form onSubmit={submit} className="flex flex-col gap-5">
                    <DialogHeader>
                        <DialogTitle>{isEdit ? "Edit deck" : "New deck"}</DialogTitle>
                        <DialogDescription>
                            {isEdit
                                ? "Change the name, description or colour."
                                : "Group the questions you want to practice, like a topic you keep forgetting."}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="flex flex-col gap-2">
                        <Label htmlFor="deck-name">Name</Label>
                        <Input
                            id="deck-name"
                            autoFocus
                            value={name}
                            maxLength={DECK_LIMITS.name}
                            placeholder="e.g. TypeScript generics"
                            onChange={e => setName(e.target.value)}
                        />
                    </div>

                    <div className="flex flex-col gap-2">
                        <div className="flex items-baseline justify-between">
                            <Label htmlFor="deck-description">Description</Label>
                            <span className="text-xs text-muted-foreground">Optional</span>
                        </div>
                        <Textarea
                            id="deck-description"
                            value={description}
                            maxLength={DECK_LIMITS.description}
                            rows={3}
                            placeholder="What's this deck for?"
                            onChange={e => setDescription(e.target.value)}
                        />
                    </div>

                    <fieldset className="flex flex-col gap-2">
                        <legend className="mb-2 text-sm font-medium">Colour</legend>
                        <div className="flex flex-wrap gap-2">
                            {DECK_COLOR_KEYS.map(key => (
                                <button
                                    key={key}
                                    type="button"
                                    role="radio"
                                    aria-checked={color === key}
                                    aria-label={DECK_COLORS[key].label}
                                    title={DECK_COLORS[key].label}
                                    onClick={() => setColor(key)}
                                    className={cn(
                                        "flex h-8 w-8 items-center justify-center rounded-full ring-offset-2 ring-offset-background transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                        DECK_COLORS[key].swatch,
                                        color === key ? "ring-2 ring-foreground" : "opacity-70 hover:opacity-100",
                                    )}
                                >
                                    {color === key && <Check className="h-4 w-4 text-white" />}
                                </button>
                            ))}
                        </div>
                    </fieldset>

                    {error && (
                        <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-red-400">
                            {error}
                        </p>
                    )}

                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isPending} className="gap-2">
                            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                            {isEdit ? "Save changes" : "Create deck"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
