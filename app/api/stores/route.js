import { NextResponse } from "next/server"
import { createStore } from "@/lib/data/stores"
import { uploadProductImage } from "@/lib/data/products"
import { isServerSupabaseConfigured, supabaseServer } from "@/lib/supabaseServer"
import { TABLES } from "@/lib/supabase"

export const dynamic = "force-dynamic"

const REQUIRED_FIELDS = ["name", "username", "description", "email", "contact", "address"]

const readField = (form, key) => String(form.get(key) ?? "").trim()

export async function GET(request) {
    if (!isServerSupabaseConfigured) {
        return NextResponse.json({ error: "Supabase no configurado" }, { status: 503 })
    }

    const email = new URL(request.url).searchParams.get("email")?.trim().toLowerCase()
    if (!email) {
        return NextResponse.json({ error: "Correo obligatorio" }, { status: 400 })
    }

    try {
        const { data, error } = await supabaseServer
            .from(TABLES.stores)
            .select("status")
            .eq("email", email)
            .maybeSingle()
        if (error) throw error
        return NextResponse.json({ exists: Boolean(data), status: data?.status ?? null })
    } catch (error) {
        return NextResponse.json(
            { error: error?.message || "No se pudo consultar la solicitud" },
            { status: 400 }
        )
    }
}

export async function POST(request) {
    if (!isServerSupabaseConfigured) {
        return NextResponse.json({ error: "Supabase no configurado" }, { status: 503 })
    }

    try {
        const form = await request.formData()
        const store = {}
        for (const field of REQUIRED_FIELDS) {
            store[field] = readField(form, field)
            if (!store[field]) {
                return NextResponse.json({ error: `El campo ${field} es obligatorio` }, { status: 400 })
            }
        }
        store.username = store.username.toLowerCase().replace(/\s+/g, "-")

        const logo = form.get("logo")
        if (logo && typeof logo.arrayBuffer === "function") {
            store.logo = await uploadProductImage(logo, supabaseServer)
        }

        const result = await createStore(store, supabaseServer)
        return NextResponse.json({ result }, { status: 201 })
    } catch (error) {
        if (error?.code === "23505") {
            return NextResponse.json(
                { error: "Ya existe una tienda con ese nombre de usuario o correo" },
                { status: 400 }
            )
        }
        return NextResponse.json(
            { error: error?.message || "No se pudo enviar la solicitud" },
            { status: 400 }
        )
    }
}
