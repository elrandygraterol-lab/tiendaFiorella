import { NextResponse } from "next/server"
import { createOrder } from "@/lib/data/orders"
import { fetchProduct } from "@/lib/data/products"
import { readCachedRates } from "@/lib/exchangeRates"
import { createGuestOrderToken, readGuestOrderToken, setGuestOrderCookie } from "@/lib/guestOrder"
import { calculateCartTotals, getRate, normalizeRateType } from "@/lib/money"
import { isServerSupabaseConfigured, supabaseServer } from "@/lib/supabaseServer"

export const dynamic = "force-dynamic"

const mergeItems = (items = []) => {
    const merged = new Map()
    items.forEach((item) => {
        const id = item?.id || item?.productId
        const quantity = Math.floor(Number(item?.quantity) || 0)
        if (!id || quantity <= 0) return
        merged.set(id, (merged.get(id) ?? 0) + quantity)
    })
    return [...merged.entries()].map(([id, quantity]) => ({ id, quantity }))
}

export async function POST(request) {
    if (!isServerSupabaseConfigured) {
        return NextResponse.json({ error: "Supabase no configurado" }, { status: 503 })
    }

    try {
        const payload = await request.json().catch(() => null)
        const contact = payload?.contact || {}
        const email = String(contact.email || "")
        const phone = String(contact.phone || "")
        const hasEmail = /[^\s@]+@[^\s@]+/.test(email)
        const hasPhone = /^[\d\s+-]+$/.test(phone.trim()) && phone.trim().length >= 6
        const lines = mergeItems(payload?.items)

        if (!lines.length) {
            return NextResponse.json({ error: "El carrito está vacío" }, { status: 400 })
        }
        if (!hasEmail && !hasPhone) {
            return NextResponse.json(
                { error: "Ingresa un correo o un WhatsApp válido" },
                { status: 400 }
            )
        }

        const pricedItems = []
        for (const line of lines) {
            const product = await fetchProduct(line.id, supabaseServer)
            if (!product) throw new Error(`Repuesto no disponible: ${line.id}`)
            const stock = Number(product.stock ?? 0)
            if (stock < line.quantity) {
                throw new Error(`Stock insuficiente: ${product.name || line.id} (necesarias ${line.quantity}, disponibles ${stock})`)
            }
            pricedItems.push({
                ...product,
                id: line.id,
                productId: line.id,
                quantity: line.quantity,
                price: Number(product.price || 0),
                rateType: normalizeRateType(product.rateType),
                storeId: product.storeId,
                exchangeRate: null,
            })
        }

        const cachedRates = await readCachedRates()
        const rates = {
            oficial: getRate(cachedRates, "oficial"),
            paralelo: getRate(cachedRates, "paralelo"),
        }
        if (!rates.oficial && !rates.paralelo) {
            throw new Error("Tasa de cambio no disponible")
        }

        const totals = calculateCartTotals(pricedItems, rates)
        const guestToken = readGuestOrderToken(request) || createGuestOrderToken()
        const address = payload.address
            ? { ...payload.address, id: undefined, createdAt: undefined }
            : undefined

        const order = await createOrder({
            items: totals.lines,
            address,
            contact: { ...contact, guestToken },
            totalUsd: totals.subtotalUsd,
            totalBs: totals.subtotalBs,
            exchangeRate: totals.exchangeRate,
            rateType: totals.rateType,
            rates,
        }, supabaseServer)

        return setGuestOrderCookie(NextResponse.json(order, { status: 201 }), guestToken)
    } catch (error) {
        return NextResponse.json(
            { error: error?.message || "No se pudo crear el pedido" },
            { status: 400 }
        )
    }
}
