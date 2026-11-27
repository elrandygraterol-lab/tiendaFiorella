import crypto from "node:crypto"

export const ADMIN_COOKIE = "fiomec_admin_session"

const TOKEN_PAYLOAD = "fiomec-admin-v1"

const getSecret = () => process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || ""

export const isAdminAuthConfigured = () => Boolean(process.env.ADMIN_PASSWORD)

export function verifyAdminPassword(password) {
    const expected = process.env.ADMIN_PASSWORD
    if (!expected || !password) return false
    const given = Buffer.from(String(password))
    const valid = Buffer.from(expected)
    if (given.length !== valid.length) return false
    return crypto.timingSafeEqual(given, valid)
}

export function createAdminToken() {
    const secret = getSecret()
    if (!secret) return null
    return crypto.createHmac("sha256", secret).update(TOKEN_PAYLOAD).digest("hex")
}

export function isAdminRequest(request) {
    const expected = createAdminToken()
    const token = request.cookies?.get?.(ADMIN_COOKIE)?.value
    return Boolean(expected && token && token === expected)
}
