import { NextResponse } from "next/server"
import { createRating } from "@/lib/data/ratings"
import { isServerSupabaseConfigured, supabaseServer } from "@/lib/supabaseServer"
import { DEFAULT_USER_ID } from "@/lib/supabase"

export const dynamic = "force-dynamic"

export async function POST(request) {
    if (!isServerSupabaseConfigured) {
        return NextResponse.json({ error: "Supabase no configurado" }, { status: 503 })
    }

    try {
        const body = await request.json().catch(() => ({}))
        const rating = Number(body?.rating)
        const review = String(body?.review ?? "").trim()

        if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
            return NextResponse.json({ error: "La calificación debe estar entre 1 y 5" }, { status: 400 })
        }
        if (review.length < 5) {
            return NextResponse.json({ error: "Escribe una reseña breve" }, { status: 400 })
        }
        if (!body?.productId) {
            return NextResponse.json({ error: "Producto inválido" }, { status: 400 })
        }

        const result = await createRating({
            rating,
            review,
            userId: DEFAULT_USER_ID,
            productId: body.productId,
            orderId: body.orderId ?? null,
        }, supabaseServer)

        return NextResponse.json({ result }, { status: 201 })
    } catch (error) {
        return NextResponse.json(
            { error: error?.message || "No se pudo guardar la reseña" },
            { status: 400 }
        )
    }
}
