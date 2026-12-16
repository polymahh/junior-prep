import { withAuth } from "next-auth/middleware"

// Flashcard decks that guests can open and practice without an account.
export const PUBLIC_LANGUAGES = ["javascript", "react", "html_css", "ui_ux", "nodejs"]

const publicDeckPage = new RegExp(`^/dashboard/(${PUBLIC_LANGUAGES.join("|")})/?$`)
const publicDeckApi = /^\/api\/language\/[^/]+\/?$/

export default withAuth({
    callbacks: {
        authorized: ({ token, req }) => {
            if (token) return true
            const { pathname } = req.nextUrl
            if (publicDeckPage.test(pathname)) return true
            // guests may read a deck, but saving answers needs an account
            if (req.method === "GET" && publicDeckApi.test(pathname)) return true
            return false
        },
    },
})

export const config = {
    matcher: [
        "/dashboard/:path*",
        "/api/users/:path*",
        "/api/teams/:path*",
        "/api/language/:path*",
        "/api/decks/:path*",
    ],
}
