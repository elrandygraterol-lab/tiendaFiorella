import { NextResponse } from "next/server"

const ADMIN_COOKIE = "fiomec_admin_session"
const TOKEN_PAYLOAD = "fiomec-admin-v1"

const encoder = new TextEncoder()

const toHex = (buffer) =>
    Array.from(new Uint8Array(buffer))
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("")

const createToken = async (secret) => {
    const key = await crypto.subtle.importKey(
        "raw",
        encoder.encode(secret),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"]
    )
    const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(TOKEN_PAYLOAD))
    return toHex(signature)
}

export async function middleware(request) {
    const secret = process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD

    if (secret) {
        const token = request.cookies.get(ADMIN_COOKIE)?.value
        const expected = await createToken(secret)
        if (token && token === expected) {
            return NextResponse.next()
        }
    }

    const loginUrl = request.nextUrl.clone()
    loginUrl.pathname = "/artefacto"
    loginUrl.search = ""
    if (request.nextUrl.pathname !== "/admin") {
        const nextPath = request.nextUrl.pathname + request.nextUrl.search
        loginUrl.searchParams.set("next", nextPath)
    }
    return NextResponse.redirect(loginUrl)
}

export const config = {
    matcher: ["/admin/:path*"],
}
