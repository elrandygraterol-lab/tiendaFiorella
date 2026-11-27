import { readSettings } from "@/lib/settingsStore"

export const dynamic = "force-dynamic"

// El número de WhatsApp es público (aparece en el footer y en el checkout).
export async function GET() {
    const settings = await readSettings()
    return Response.json({ whatsappNumber: settings.whatsappNumber })
}
