import SettingsForm from "@/components/admin/SettingsForm"
import { readSettings } from "@/lib/settingsStore"

export const dynamic = "force-dynamic"

export default async function AdminSettingsPage() {
    const settings = await readSettings()

    return (
        <div className="max-w-2xl">
            <h1 className="text-2xl text-slate-500 mb-1">Configuración <span className="text-slate-800 font-medium">de la tienda</span></h1>
            <p className="text-sm text-slate-400 mb-8">
                Define a qué WhatsApp llegan los pedidos que hacen los clientes desde el carrito.
            </p>
            <SettingsForm initialWhatsappNumber={settings.whatsappNumber} />
        </div>
    )
}
