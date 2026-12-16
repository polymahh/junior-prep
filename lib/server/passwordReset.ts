import { SignJWT, jwtVerify } from "jose"

type ResetUser = { id: string; email: string; password: string | null }

const PURPOSE = "password-reset"

// The signing key mixes the server secret with this user's id and current password hash,
// so a link only works for its own account and stops working once the password changes.
function signingKey(user: ResetUser) {
    const secret = process.env.JWT_VERIFY_SECRET || process.env.NEXTAUTH_SECRET
    if (!secret) throw new Error("JWT_VERIFY_SECRET (or NEXTAUTH_SECRET) must be set to issue reset links")
    return new TextEncoder().encode(`${secret}:${user.id}:${user.password ?? ""}`)
}

export function createResetToken(user: ResetUser) {
    return new SignJWT({ email: user.email, purpose: PURPOSE })
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(user.id)
        .setIssuedAt()
        .setExpirationTime("30m")
        .sign(signingKey(user))
}

export async function isValidResetToken(token: string, user: ResetUser) {
    try {
        const { payload } = await jwtVerify(token, signingKey(user), { algorithms: ["HS256"] })
        return payload.purpose === PURPOSE && payload.sub === user.id && payload.email === user.email
    } catch {
        return false
    }
}
