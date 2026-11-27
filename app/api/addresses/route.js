import { NextResponse } from "next/server"
import { createAddress } from "@/lib/data/addresses"
import { isServerSupabaseConfigured, supabaseServer } from "@/lib/supabaseServer"
import { DEFAULT_USER_ID } from "@/lib/supabase"

export const dynamic = "force-dynamic"

const REQUIRED_FIELDS = ["name", "email", "street", "city", "state", "zip", "country", "phone"]

export async function POST(request) {
    if (!isServerSupabaseConfigured) {
        return NextResponse.json({ error: "Supabase no configurado" }, { status: 503 })
    }

    try {
        const address = await request.json().catch(() => ({}))
        for (const field of REQUIRED_FIELDS) {
            if (!String(address?.[field] ?? "").trim()) {
                return NextResponse.json({ error: `El campo ${field} es obligatorio` }, { status: 400 })
            }
        }

        const result = await createAddress({ ...address, userId: DEFAULT_USER_ID }, supabaseServer)
        return NextResponse.json({ result }, { status: 201 })
    } catch (error) {
        return NextResponse.json(
            { error: error?.message || "No se pudo guardar la dirección" },
            { status: 400 }
        )
    }
}
