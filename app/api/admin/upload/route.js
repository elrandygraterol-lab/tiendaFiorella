import { NextResponse } from "next/server"
import { isAdminRequest } from "@/lib/adminAuth"
import { isServerSupabaseConfigured, supabaseServer } from "@/lib/supabaseServer"
import { uploadProductImage } from "@/lib/data/products"

export const dynamic = "force-dynamic"

export async function POST(request) {
    if (!isAdminRequest(request)) {
        return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }
    if (!isServerSupabaseConfigured) {
        return NextResponse.json({ error: "Supabase no configurado" }, { status: 503 })
    }

    try {
        const formData = await request.formData()
        const file = formData.get("file")
        if (!file || typeof file.arrayBuffer !== "function") {
            return NextResponse.json({ error: "Archivo inválido" }, { status: 400 })
        }
        const result = await uploadProductImage(file, supabaseServer)
        return NextResponse.json({ result }, { status: 201 })
    } catch (error) {
        return NextResponse.json(
            { error: error?.message || "No se pudo subir la imagen" },
            { status: 400 }
        )
    }
}
