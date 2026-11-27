// Configuración de la tienda guardada en el servidor (no en localStorage):
// el admin la define en su navegador, pero los clientes la necesitan al hacer un pedido.
import fs from "node:fs/promises"
import path from "node:path"
import { isValidWhatsappNumber, normalizeWhatsappNumber } from "@/lib/phone"
import { TABLES } from "@/lib/supabase"
import { isServerSupabaseConfigured, supabaseServer } from "@/lib/supabaseServer"

const SETTINGS_DIR = path.join(process.cwd(), "data")
const SETTINGS_FILE = path.join(SETTINGS_DIR, "settings.json")

export const DEFAULT_SETTINGS = {
    whatsappNumber: "584241394832",
}

const normalizeSettings = (settings) => ({
    ...DEFAULT_SETTINGS,
    ...settings,
    whatsappNumber: normalizeWhatsappNumber(settings.whatsappNumber) || DEFAULT_SETTINGS.whatsappNumber,
})

async function readLocalSettings() {
    try {
        const raw = await fs.readFile(SETTINGS_FILE, "utf8")
        return normalizeSettings(JSON.parse(raw))
    } catch {
        return normalizeSettings({ whatsappNumber: process.env.WHATSAPP_NUMBER || DEFAULT_SETTINGS.whatsappNumber })
    }
}

export async function readSettings() {
    if (isServerSupabaseConfigured) {
        const { data, error } = await supabaseServer
            .from(TABLES.settings)
            .select("whatsappNumber, updatedAt")
            .eq("id", "default")
            .maybeSingle()
        if (!error && data) return normalizeSettings(data)
    }
    return readLocalSettings()
}

export async function saveSettings({ whatsappNumber }) {
    const digits = normalizeWhatsappNumber(whatsappNumber)

    if (!isValidWhatsappNumber(digits)) {
        throw new Error("Ingresa un número de WhatsApp válido con código de país (10 a 15 dígitos).")
    }

    const current = await readSettings()
    const next = { ...current, whatsappNumber: digits, updatedAt: new Date().toISOString() }

    if (isServerSupabaseConfigured) {
        const { error } = await supabaseServer.from(TABLES.settings).upsert(
            { id: "default", whatsappNumber: digits, updatedAt: next.updatedAt },
            { onConflict: "id" }
        )
        if (error) throw error
        return next
    }

    await fs.mkdir(SETTINGS_DIR, { recursive: true })
    await fs.writeFile(SETTINGS_FILE, JSON.stringify(next, null, 2), "utf8")

    return next
}
