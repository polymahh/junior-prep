import { db } from "@/db"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { compare } from "bcryptjs"
import { NextAuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import GitHubProvider from "next-auth/providers/github"

// bcrypt hash of a random value nobody knows; compared against when the email has no account.
const DUMMY_HASH = "$2b$10$RxHc5/FqIvpW/3DP731tA.opAsZ/HqyUevCqT1TF/pNnkFNlspSuS"

export const authOptions: NextAuthOptions = {
    secret: process.env.NEXTAUTH_SECRET,
    adapter: PrismaAdapter(db),
    session: {
        strategy: "jwt",
    },
    providers: [
        GitHubProvider({
            clientId: process.env.GITHUB_ID as string,
            clientSecret: process.env.GITHUB_SECRET as string,
            allowDangerousEmailAccountLinking: true,
            profile(profile) {
                return {
                    id: profile.id,
                    name: profile.name,
                    email: profile.email,
                    username: profile.login,
                    image: profile.avatar_url,
                    provider: "github",
                }
            },
        }),
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email", placeholder: "email@gmail.com" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                const email = credentials?.email?.trim()
                const password = credentials?.password
                if (!email || !password) return null

                const existingUser = await db.user.findUnique({ where: { email } })
                // Always run one bcrypt comparison so a missing account takes as long as a wrong password.
                const passwordMatch = await compare(password, existingUser?.password ?? DUMMY_HASH)
                if (!existingUser?.password || !passwordMatch) return null

                return {
                    id: `${existingUser.id}`,
                    username: existingUser.username,
                    email: existingUser.email,
                }
            },
        }),
    ],

    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.username = user.username
                token.id = user.id
            }
            return token
        },

        session({ token, session }) {
            if (token && session.user) {
                session.user.username = token.username as string
                session.user.id = token.id as string
            }
            return session
        },
    },
    pages: {
        signIn: "/login",
        signOut: "/auth/signout",
        error: "/auth/error", // Error code passed in query string as ?error=
        // verifyRequest: '/auth/verify-request', // (used for check email message)
        // newUser: '/auth/new-user' // New users will be directed here on first sign in (leave the property out if not of interest)
    },
}
