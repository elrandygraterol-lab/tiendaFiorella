import { NextResponse } from "next/server"
import { fetchOrdersByGuestToken } from "@/lib/data/orders"
import { readGuestOrderToken } from "@/lib/guestOrder"
import { isServerSupabaseConfigured, supabaseServer } from "@/lib/supabaseServer"

export const dynamic = "force-dynamic"

const headers = { "Cache-Control": "no-store" }

export async function GET(request) {
    const guestToken = readGuestOrderToken(request)
    if (!guestToken) return NextResponse.json({ orders: [] }, { headers })

    if (!isServerSupabaseConfigured) {
        return NextResponse.json({ error: "Supabase no configurado" }, { status: 503, headers })
    }

    try {
        const orders = await fetchOrdersByGuestToken(guestToken, supabaseServer)
        return NextResponse.json({ orders }, { headers })
    } catch (error) {
        return NextResponse.json(
            { error: error?.message || "No se pudieron obtener los pedidos" },
            { status: 400, headers }
        )
    }
}
