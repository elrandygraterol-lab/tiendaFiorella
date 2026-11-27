"use client"

import { useState, useTransition } from "react"
import { toast } from "react-hot-toast"
import { saveWhatsappSettings } from "@/app/admin/settings/actions"
import { formatWhatsappNumber, normalizeWhatsappNumber } from "@/lib/phone"

const SettingsForm = ({ initialWhatsappNumber }) => {

    const [whatsappNumber, setWhatsappNumber] = useState(formatWhatsappNumber(initialWhatsappNumber))
    const [isPending, startTransition] = useTransition()

    const digits = normalizeWhatsappNumber(whatsappNumber)
    const preview = formatWhatsappNumber(digits)

    const handleSubmit = (event) => {
        event.preventDefault()

        startTransition(async () => {
            const result = await saveWhatsappSettings({ whatsappNumber })
            if (!result.ok) {
                toast.error(result.error)
                return
            }
            setWhatsappNumber(formatWhatsappNumber(result.whatsappNumber))
            toast.success("Número de WhatsApp actualizado")
        })
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-5 bg-white border border-slate-200 rounded-xl p-6">
            <div>
                <label htmlFor="whatsappNumber" className="block text-sm font-medium text-slate-700 mb-1.5">
                    Número de WhatsApp para pedidos
                </label>
                <input
                    id="whatsappNumber"
                    name="whatsappNumber"
                    type="tel"
                    inputMode="tel"
                    value={whatsappNumber}
                    onChange={(event) => setWhatsappNumber(event.target.value)}
                    placeholder="+58 424-1394832"
                    className="w-full border border-slate-300 rounded-md p-2.5 text-slate-700 outline-none focus:border-slate-500"
                    required
                />
                <p className="text-xs text-slate-400 mt-2">
                    Escríbelo con código de país. Se guardará como <span className="font-medium text-slate-500">{digits || "—"}</span> y los pedidos se abrirán en wa.me con ese número.
                </p>
            </div>

            <div className="rounded-lg bg-slate-50 border border-slate-200 p-4 text-sm text-slate-500">
                <p className="font-medium text-slate-600 mb-2">Así llegará cada pedido</p>
                <p className="whitespace-pre-line text-xs leading-relaxed">
{`*NUEVO PEDIDO — FIOMEC*
Pedido: FMC-123456
Fecha: 24/11/2026, 10:30:00

*Repuestos solicitados*
• 2x Pastillas de freno — $24,00 / Bs 840,00

*Total: $24,00 / Bs 840,00*

*Datos del cliente*
Nombre: Nombre
Correo: (si lo dejó)
WhatsApp: ${preview || "+58 424-1394832"}

👉 *Gestionar este pedido:*
/admin/orders?order=FMC-123456`}
                </p>
            </div>

            <button
                type="submit"
                disabled={isPending}
                className="self-start bg-slate-700 text-white text-sm px-5 py-2.5 rounded hover:bg-slate-900 active:scale-95 transition-all disabled:opacity-60"
            >
                {isPending ? "Guardando..." : "Guardar configuración"}
            </button>
        </form>
    )
}

export default SettingsForm
