import { NextResponse } from "next/server"
import { isAdminRequest } from "@/lib/adminAuth"
import { isServerSupabaseConfigured, supabaseServer } from "@/lib/supabaseServer"
import { createProduct, updateProduct, deleteProduct, setProductStock } from "@/lib/data/products"
import { attendOrder, updateOrderStatus } from "@/lib/data/orders"
import { createCoupon, deleteCoupon } from "@/lib/data/coupons"
import { deleteRating } from "@/lib/data/ratings"
import { updateStoreStatus, toggleStoreActive } from "@/lib/data/stores"

export const dynamic = "force-dynamic"

export async function POST(request) {
    if (!isAdminRequest(request)) {
        return NextResponse.json({ error: "No autorizado" }, { status: 401 })
    }
    if (!isServerSupabaseConfigured) {
        return NextResponse.json({ error: "Supabase no configurado" }, { status: 503 })
    }

    try {
        const { action, payload = {} } = await request.json().catch(() => ({}))
        let result

        switch (action) {
            case "product.create":
                result = await createProduct(payload, supabaseServer)
                break
            case "product.update":
                result = await updateProduct(payload.id, payload.changes, supabaseServer)
                break
            case "product.delete":
                result = await deleteProduct(payload.id, supabaseServer)
                break
            case "product.stock":
                result = await setProductStock(payload.id, payload.stock, supabaseServer)
                break
            case "order.status":
                result = await updateOrderStatus(payload.id, payload.status, supabaseServer)
                break
            case "order.attend":
                result = await attendOrder(payload.id, payload.soldItems, supabaseServer)
                break
            case "coupon.create":
                result = await createCoupon(payload.coupon, supabaseServer)
                break
            case "coupon.delete":
                result = await deleteCoupon(payload.code, supabaseServer)
                break
            case "rating.delete":
                result = await deleteRating(payload.id, supabaseServer)
                break
            case "store.status":
                result = await updateStoreStatus(payload.id, payload.status, supabaseServer)
                break
            case "store.active":
                result = await toggleStoreActive(payload.id, payload.isActive, supabaseServer)
                break
            default:
                return NextResponse.json({ error: "Acción desconocida" }, { status: 400 })
        }

        return NextResponse.json({ result })
    } catch (error) {
        return NextResponse.json(
            { error: error?.message || "No se pudo completar la acción" },
            { status: 400 }
        )
    }
}
