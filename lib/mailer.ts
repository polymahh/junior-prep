// Sends email through Resend's HTTP API (SMTP isn't available on Cloudflare Workers).
// Until you verify a domain in Resend, EMAIL_FROM must be onboarding@resend.dev and mail
// only reaches your own Resend account address.

const appUrl = () => process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_API_URL || ""

async function sendEmail(to: string, subject: string, html: string) {
    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) {
        console.error("RESEND_API_KEY is not set; email not sent")
        return false
    }
    try {
        const res = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
            body: JSON.stringify({
                from: process.env.EMAIL_FROM || "Junior-Prep <onboarding@resend.dev>",
                to,
                subject,
                html,
            }),
        })
        if (!res.ok) console.error("Resend rejected the email", res.status, await res.text())
        return res.ok
    } catch (error) {
        console.error("Resend request failed", error)
        return false
    }
}

function link(path: string, params: Record<string, string>) {
    return `${appUrl()}${path}?${new URLSearchParams(params).toString()}`
}

export async function sendverificationEmail(email: string, token: string) {
    return sendEmail(
        email,
        "Verify your email",
        `<p>Click the link below to verify your email:</p>
         <p><a href="${link("/verify", { email, token })}">Verify email</a></p>`,
    )
}

export async function newPasswordEmail(email: string, token: string) {
    return sendEmail(
        email,
        "Reset your Junior-Prep password",
        `<h3>Reset password</h3>
         <p>Need to reset your password? Click the link below. It works for 30 minutes.</p>
         <p><a href="${link("/new_password", { email, token })}">Choose a new password</a></p>
         <p>If you didn't ask for this, you can ignore this email.</p>`,
    )
}
