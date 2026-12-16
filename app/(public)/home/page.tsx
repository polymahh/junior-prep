import { Icons } from "@/components/icons"
import { buttonVariants } from "@/components/ui/button"
import { siteConfig } from "@/config/site"
import { db } from "@/db"
import { ArrowRight, BarChart3, Check, Cloud, Eye, Repeat, Sparkles, Users } from "lucide-react"
import { getServerSession } from "next-auth"
import Image from "next/image"
import Link from "next/link"

const topicLabels: Record<string, string> = {
    javascript: "JavaScript",
    react: "React",
    html_css: "HTML & CSS",
    ui_ux: "UI / UX",
    nodejs: "Node.js",
}

const steps = [
    { icon: Eye, title: "Read the question", text: "Answer it in your head, the way you would in an interview." },
    { icon: Check, title: "Reveal the answer", text: "Flip the card and compare it with what you came up with." },
    {
        icon: Repeat,
        title: "Rate how it went",
        text: "Again, hard, good or easy. Cards you struggle with come back sooner.",
    },
]

const accountPerks = [
    { icon: Cloud, text: "Keep your progress on any device" },
    { icon: BarChart3, text: "See your last 7 days of practice and time spent" },
    { icon: Users, text: "Join teams and build projects with other juniors" },
]

// Card counts are a nice extra: the landing page must still render if the database is unreachable.
async function getDeckSizes(): Promise<Record<string, number>> {
    try {
        const languages = await db.language.findMany({
            select: { languageName: true, _count: { select: { Flashcard: true } } },
        })
        return Object.fromEntries(languages.map(l => [l.languageName, l._count.Flashcard]))
    } catch {
        return {}
    }
}

export default async function Home() {
    const [session, deckSizes] = await Promise.all([getServerSession(), getDeckSizes()])
    const signedIn = !!session?.user
    const firstDeck = siteConfig.languageNav[0].href
    const totalCards = Object.values(deckSizes).reduce((sum, n) => sum + n, 0)

    return (
        <section className="container flex flex-col items-center gap-24 pt-10 pb-12 md:pt-16">
            <div className="absolute w-full h-screen bg-gradient-linear top-32 left-0 -z-10"></div>

            {/* Hero */}
            <div className="flex mx-auto max-w-[980px] flex-col items-center gap-6 text-center">
                <span className="inline-flex items-center gap-2 rounded-full border bg-background/60 px-4 py-1 text-sm text-muted-foreground backdrop-blur">
                    <Sparkles className="h-4 w-4 text-hard" />
                    <span className="hidden sm:inline">Free and open source.</span> No sign-up needed.
                </span>
                <h1 className="text-4xl font-extrabold leading-tight tracking-tighter sm:text-5xl md:text-7xl">
                    Ace Your Interviews with{" "}
                    <span className="relative whitespace-nowrap">
                        Junior-Prep.
                        <Icons.line className="absolute w-4/5 -bottom-1 left-4" />
                    </span>
                </h1>
                <p className="max-w-[640px] text-lg">
                    Practice real junior developer interview questions with spaced-repetition flashcards. Start right
                    now in your browser, and create an account only if you want to keep score.
                </p>

                <div className="flex flex-col items-center gap-3 pt-4 sm:flex-row sm:gap-4">
                    <Link
                        href={firstDeck}
                        className={buttonVariants({
                            variant: "hero",
                            size: "hero",
                            className: "gap-2 shadow-md shadow-fuchsia-700 font-semibold",
                        })}
                    >
                        {signedIn ? "Continue practicing" : "Start practicing"}
                        <ArrowRight className="h-5 w-5" />
                    </Link>
                    <Link
                        href={signedIn ? siteConfig.links.dashboard : siteConfig.links.login}
                        className={buttonVariants({
                            variant: "outline",
                            className: "h-auto rounded-full bg-background/40 px-8 py-4 text-base backdrop-blur",
                        })}
                    >
                        {signedIn ? "Go to your dashboard" : "Sign in to track progress"}
                    </Link>
                </div>
                {totalCards > 0 && (
                    <p className="text-sm text-muted-foreground">
                        {totalCards} questions across {siteConfig.languageNav.length} topics
                    </p>
                )}
            </div>

            {/* Topic picker */}
            <div className="flex w-full max-w-[1100px] flex-col gap-8">
                <div className="flex flex-col items-center gap-2 text-center">
                    <h2 className="text-3xl font-bold tracking-tight">Pick a topic and start</h2>
                    <p className="text-muted-foreground">Every deck is open to everyone. Jump straight in.</p>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {siteConfig.languageNav.map(topic => {
                        const Icon = Icons[topic.icon as keyof typeof Icons]
                        const size = deckSizes[topic.language]
                        return (
                            <Link
                                key={topic.href}
                                href={topic.href}
                                className="group flex flex-col gap-4 rounded-xl border bg-background/70 p-6 backdrop-blur transition-colors hover:border-foreground/30 hover:bg-secondary/60"
                            >
                                <div className="flex items-center gap-3">
                                    <Icon className="h-9 w-9 rounded-sm" />
                                    <h3 className="text-lg font-semibold">
                                        {topicLabels[topic.language] ?? topic.title}
                                    </h3>
                                    {size ? (
                                        <span className="ml-auto rounded-full bg-secondary px-2.5 py-0.5 text-xs text-muted-foreground">
                                            {size} cards
                                        </span>
                                    ) : null}
                                </div>
                                <p className="text-sm text-muted-foreground">{topic.description}</p>
                                <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium">
                                    Practice now
                                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                                </span>
                            </Link>
                        )
                    })}
                </div>
            </div>

            {/* How it works */}
            <div className="flex w-full max-w-[1100px] flex-col gap-8">
                <h2 className="text-center text-3xl font-bold tracking-tight">How it works</h2>
                <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {steps.map((step, i) => (
                        <li key={step.title} className="flex gap-4 rounded-xl border bg-background/70 p-6">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary">
                                <step.icon className="h-5 w-5" />
                            </span>
                            <div className="flex flex-col gap-1">
                                <h3 className="font-semibold">
                                    {i + 1}. {step.title}
                                </h3>
                                <p className="text-sm text-muted-foreground">{step.text}</p>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>

            {/* Optional account */}
            <div className="grid w-full max-w-[1100px] grid-cols-1 items-center gap-10 rounded-2xl border bg-background/70 p-6 md:p-10 lg:grid-cols-[2fr_3fr]">
                <div className="flex flex-col gap-5">
                    <h2 className="text-3xl font-bold tracking-tight">Want to keep score?</h2>
                    <p className="text-muted-foreground">
                        As a guest, your progress stays in this browser. A free account adds:
                    </p>
                    <ul className="flex flex-col gap-3">
                        {accountPerks.map(perk => (
                            <li key={perk.text} className="flex items-center gap-3">
                                <perk.icon className="h-5 w-5 shrink-0 text-good" />
                                <span>{perk.text}</span>
                            </li>
                        ))}
                    </ul>
                    {!signedIn && (
                        <div className="flex flex-wrap items-center gap-4 pt-2">
                            <Link
                                href={siteConfig.links.login}
                                className={buttonVariants({
                                    variant: "secondary",
                                    className: "gap-2 rounded-full px-6",
                                })}
                            >
                                <Icons.gitHub className="h-4 w-4" />
                                Sign in with GitHub
                            </Link>
                            <Link
                                href={firstDeck}
                                className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                            >
                                Maybe later
                            </Link>
                        </div>
                    )}
                </div>
                <div className="relative">
                    <Image
                        src={"/images/jp-dashboard.png"}
                        alt="The Junior-Prep dashboard with practice stats and teams"
                        height={500}
                        width={1100}
                        className="rounded-lg border"
                    />
                    <Icons.trophy className="absolute w-28 -right-10 -bottom-10 hidden xl:block" />
                </div>
            </div>

            {/* Contribute */}
            <div className="flex flex-col items-center gap-6">
                <p className="text-2xl font-semibold text-center">To collaborate or contribute</p>
                <div className="flex gap-6">
                    <Link href={siteConfig.links.github} target="_blank" rel="noreferrer">
                        <div className={buttonVariants({ size: "icon", variant: "ghost", className: "w-14 h-14" })}>
                            <Icons.gitHub className="w-10 h-10" />
                            <span className="sr-only">GitHub</span>
                        </div>
                    </Link>
                    <Link href={siteConfig.links.discord} target="_blank" rel="noreferrer">
                        <div className={buttonVariants({ size: "icon", variant: "ghost", className: "w-14 h-14" })}>
                            <Icons.discord className="w-10 h-10 fill-current" />
                            <span className="sr-only">Discord</span>
                        </div>
                    </Link>
                </div>
            </div>
        </section>
    )
}
