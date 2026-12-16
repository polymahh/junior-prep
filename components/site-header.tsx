import { Icons } from "@/components/icons"
import { ThemeToggle } from "@/components/theme-toggle"
import { buttonVariants } from "@/components/ui/button"
import { siteConfig } from "@/config/site"
import Link from "next/link"

export function SiteHeader({ signedIn = false }: { signedIn?: boolean }) {
    return (
        <header className="w-full border-b  bg-background">
            <div className="container flex h-16 items-center justify-between gap-4">
                <Link href="/" className="flex items-center space-x-2">
                    <Icons.logo className="flex h-8 w-44" />
                </Link>
                <div className="flex flex-1 items-center justify-end">
                    <nav className="flex items-center gap-1 sm:gap-2">
                        <Link
                            href={siteConfig.links.github}
                            className="hidden sm:block"
                            target="_blank"
                            rel="noreferrer"
                        >
                            <div
                                className={buttonVariants({
                                    size: "icon",
                                    variant: "ghost",
                                })}
                            >
                                <Icons.gitHub className="h-8 w-8" />
                                <span className="sr-only">GitHub</span>
                            </div>
                        </Link>
                        <Link
                            href={siteConfig.links.discord}
                            target="_blank"
                            rel="noreferrer"
                            className="hidden sm:block"
                        >
                            <div
                                className={buttonVariants({
                                    size: "icon",
                                    variant: "ghost",
                                })}
                            >
                                <Icons.discord className="h-8 w-8 fill-current" />
                                <span className="sr-only">Discord</span>
                            </div>
                        </Link>
                        <ThemeToggle />
                        <Link
                            href={signedIn ? siteConfig.links.dashboard : siteConfig.links.login}
                            className={buttonVariants({
                                variant: "outline",
                                size: "sm",
                                className: "ml-1 rounded-full",
                            })}
                        >
                            {signedIn ? "Dashboard" : "Sign in"}
                        </Link>
                    </nav>
                </div>
            </div>
        </header>
    )
}
