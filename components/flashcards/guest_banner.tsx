"use client"

import { Info } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

function GuestBanner() {
    const pathname = usePathname()
    return (
        <div className="flex items-start gap-2 rounded-lg border border-dashed px-3 py-2 text-xs text-muted-foreground sm:items-center sm:text-sm">
            <Info className="mt-0.5 h-4 w-4 shrink-0 sm:mt-0" />
            <p>
                You&apos;re practicing as a guest. Progress is saved in this browser only.{" "}
                <Link
                    href={`/login?callbackUrl=${encodeURIComponent(pathname)}`}
                    className="font-medium text-foreground underline underline-offset-4"
                >
                    Sign in
                </Link>{" "}
                to keep it across devices.
            </p>
        </div>
    )
}

export default GuestBanner
