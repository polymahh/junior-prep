"use client"

import { Icons } from "../icons"
import { MobileSidebar } from "../side-bar"
import ProfileDropdown from "./ProfileDropdown"
import { useParams, usePathname } from "next/navigation"

function Navbar() {
    const params = useParams()
    const pathname = usePathname()
    let page = pathname.split("/").pop()

    if (params.id) {
        page = "teams"
    }
    if (pathname.startsWith("/dashboard/custom")) {
        page = "custom"
    }
    const titles: Record<string, string> = { custom: "Custom cards", html_css: "HTML/CSS", ui_ux: "UI/UX" }
    const title = titles[page ?? ""] ?? page
    // pages without a matching icon (e.g. new routes) would otherwise crash the navbar
    const Icon = Icons[page as keyof typeof Icons] ?? Icons.dashboard

    return (
        <div className="flex w-full items-center justify-center md:justify-start gap-2 border-b  p-4 md:px-8  z-30">
            <MobileSidebar />

            <Icon className="h-6 w-6 hidden md:block" />
            <h1 className="text-lg font-semibold flex-1 capitalize">{title}</h1>
            <div className="ml-auto ">
                <ProfileDropdown />
            </div>
        </div>
    )
}

export default Navbar
