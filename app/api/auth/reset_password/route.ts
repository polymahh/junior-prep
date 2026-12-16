import { db } from "@/db"
import { newPasswordEmail } from "@/lib/mailer"
import { createResetToken, isValidResetToken } from "@/lib/server/passwordReset"
import { changePasswordSchema, emailSchema } from "@/lib/validators/auth"
import { hash } from "bcryptjs"
import { NextResponse } from "next/server"
import { ZodError } from "zod"

const SENT = { message: "If that email has an account, a reset link is on its way." }

// Request a reset link. The answer is the same whether or not the account exists.
export async function POST(req: Request) {
    try {
        const { email } = emailSchema.parse(await req.json())
        const user = await db.user.findUnique({ where: { email }, select: { id: true, email: true, password: true } })
        if (user) {
            const token = await createResetToken(user)
            const sent = await newPasswordEmail(user.email, token)
            if (!sent)
                return NextResponse.json({ message: "We couldn't send the email. Try again later." }, { status: 502 })
        }
        return NextResponse.json(SENT, { status: 200 })
    } catch (error) {
        if (error instanceof ZodError) return NextResponse.json({ message: error.issues[0]?.message }, { status: 400 })
        console.error("reset_password POST", error)
        return NextResponse.json({ message: "Something went wrong!" }, { status: 500 })
    }
}

// Set a new password with a valid link.
export async function PUT(req: Request) {
    try {
        const { email, token, password } = changePasswordSchema.parse(await req.json())
        const user = await db.user.findUnique({ where: { email }, select: { id: true, email: true, password: true } })
        if (!user || !(await isValidResetToken(token, user))) {
            return NextResponse.json({ message: "This reset link is invalid or has expired." }, { status: 401 })
        }
        await db.user.update({ where: { id: user.id }, data: { password: await hash(password, 10) } })
        return NextResponse.json({ message: "Password changed successfully" }, { status: 200 })
    } catch (error) {
        if (error instanceof ZodError) return NextResponse.json({ message: error.issues[0]?.message }, { status: 400 })
        console.error("reset_password PUT", error)
        return NextResponse.json({ message: "Something went wrong!" }, { status: 500 })
    }
}
