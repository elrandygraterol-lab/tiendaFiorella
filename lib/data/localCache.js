// Persistencia local para cuando la app corre sin Supabase.
// Los datos dummy viven en localStorage para no perderse al recargar.

export function readCache(key, fallback) {
    if (typeof window === "undefined") return fallback
    try {
        const raw = window.localStorage.getItem(key)
        if (!raw) return fallback
        const parsed = JSON.parse(raw)
        return parsed ?? fallback
    } catch {
        return fallback
    }
}

export function writeCache(key, value) {
    if (typeof window === "undefined") return
    try {
        window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
        // Sin espacio o almacenamiento bloqueado: seguimos solo en memoria.
    }
}
