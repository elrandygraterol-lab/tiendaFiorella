// Utilidades de teléfono compartidas entre servidor y cliente.

export function normalizeWhatsappNumber(value = "") {
    const digits = String(value).replace(/\D/g, "")
    if (digits.startsWith("0") && digits.length === 11) {
        return `58${digits.slice(1)}`
    }
    return digits
}

export function isValidWhatsappNumber(value = "") {
    const digits = normalizeWhatsappNumber(value)
    return digits.length >= 10 && digits.length <= 15
}

export function formatWhatsappNumber(value = "") {
    const digits = normalizeWhatsappNumber(value)
    if (!digits) return ""
    if (digits.startsWith("58") && digits.length === 12) {
        return `+58 ${digits.slice(2, 5)}-${digits.slice(5)}`
    }
    return `+${digits}`
}

export function isValidEmail(value = "") {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim())
}
