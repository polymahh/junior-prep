import React from "react"

function Layout({ children }: { children: React.ReactNode }) {
    return <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 py-2 md:py-6">{children}</div>
}

export default Layout
