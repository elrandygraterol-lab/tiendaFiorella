"use server"

import { revalidatePath } from "next/cache"
import { saveSettings } from "@/lib/settingsStore"

export async function saveWhatsappSettings({ whatsappNumber }) {
    try {
        const settings = await saveSettings({ whatsappNumber })
        revalidatePath("/admin/settings")
        return { ok: true, whatsappNumber: settings.whatsappNumber }
    } catch (error) {
        return { ok: false, error: error?.message || "No se pudo guardar la configuración" }
    }
}
