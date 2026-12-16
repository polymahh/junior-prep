// Accent colours a user can pick for a deck. Class names are written out in full so Tailwind keeps them.
export const DECK_COLORS = {
    violet: {
        label: "Violet",
        swatch: "bg-violet-500",
        text: "text-violet-500",
        soft: "bg-violet-500/10",
        border: "border-violet-500/40",
    },
    blue: {
        label: "Blue",
        swatch: "bg-sky-500",
        text: "text-sky-500",
        soft: "bg-sky-500/10",
        border: "border-sky-500/40",
    },
    emerald: {
        label: "Green",
        swatch: "bg-emerald-500",
        text: "text-emerald-500",
        soft: "bg-emerald-500/10",
        border: "border-emerald-500/40",
    },
    amber: {
        label: "Amber",
        swatch: "bg-amber-500",
        text: "text-amber-500",
        soft: "bg-amber-500/10",
        border: "border-amber-500/40",
    },
    rose: {
        label: "Rose",
        swatch: "bg-rose-500",
        text: "text-rose-500",
        soft: "bg-rose-500/10",
        border: "border-rose-500/40",
    },
    slate: {
        label: "Slate",
        swatch: "bg-slate-400",
        text: "text-slate-400",
        soft: "bg-slate-400/10",
        border: "border-slate-400/40",
    },
} as const

export type DeckColor = keyof typeof DECK_COLORS
export const DECK_COLOR_KEYS = Object.keys(DECK_COLORS) as [DeckColor, ...DeckColor[]]

export function deckColor(color?: string | null) {
    return DECK_COLORS[(color as DeckColor) in DECK_COLORS ? (color as DeckColor) : "violet"]
}
