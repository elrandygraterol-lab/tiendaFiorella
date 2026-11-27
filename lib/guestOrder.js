export const GUEST_ORDER_COOKIE = "fiomec_order_guest"

const TOKEN_PATTERN = /^[a-zA-Z0-9_-]{16,64}$/

const cookieOptions = () => ({
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    secure: process.env.NODE_ENV === "production",
})

export function createGuestOrderToken() {
    if (globalThis.crypto?.randomUUID) {
        return globalThis.crypto.randomUUID()
    }
    return `guest${Date.now()}${Math.random().toString(36).slice(2)}`.replace(/\./g, "")
}

export function readGuestOrderToken(request) {
    const value = request.cookies?.get(GUEST_ORDER_COOKIE)?.value
    return TOKEN_PATTERN.test(value || "") ? value : null
}

export function setGuestOrderCookie(response, token) {
    response.cookies.set(GUEST_ORDER_COOKIE, token, cookieOptions())
    return response
}
