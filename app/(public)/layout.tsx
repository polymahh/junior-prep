import { SiteFooter } from "@/components/SiteFooter"
import { SiteHeader } from "@/components/site-header"
import { getServerSession } from "next-auth"
import React, { ReactNode } from "react"

async function PublicLayout({ children }: { children: ReactNode }) {
    const session = await getServerSession()
    return (
        <section className="flex flex-col justify-between min-h-screen">
            <SiteHeader signedIn={!!session?.user} />
            <div className=" overflow-x-hidden grow ">{children}</div>

            <SiteFooter />
        </section>
    )
}

export default PublicLayout
