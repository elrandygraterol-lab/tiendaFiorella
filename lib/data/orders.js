import { orderDummyData } from "@/assets/assets"
import { DEFAULT_USER_ID, TABLES, isSupabaseConfigured, supabase } from "@/lib/supabase"
import { fetchProduct, setProductStock } from "@/lib/data/products"
import { readCache, writeCache } from "@/lib/data/localCache"
import { getRate } from "@/lib/money"

const ORDERS_STORAGE_KEY = "fiomec:orders"

let memoryOrders = null

const getMemoryOrders = () => {
    if (!memoryOrders) {
        memoryOrders = readCache(ORDERS_STORAGE_KEY, orderDummyData.map((order) => ({ ...order })))
    }
    return memoryOrders
}

const saveMemoryOrders = (orders) => {
    memoryOrders = orders
    writeCache(ORDERS_STORAGE_KEY, orders)
}

const ORDER_SELECT = "*, user:users(*), store:stores(*), address:addresses(*), orderItems:order_items(*, product:products(*))"

const roundMoney = (value) => Number(Number(value || 0).toFixed(2))
const roundRate = (value) => Number(Number(value || 0).toFixed(4))
const normalizeQuantity = (value) => Math.max(0, Math.floor(Number(value) || 0))

const aggregateLines = (lines) => {
    const byProduct = new Map()
    lines.forEach(({ productId, quantity }) => {
        if (!productId) return
        byProduct.set(productId, (byProduct.get(productId) ?? 0) + quantity)
    })
    return [...byProduct.entries()]
        .map(([productId, quantity]) => ({ productId, quantity }))
        .filter((line) => line.quantity > 0)
}

const linesFromOrder = (order) => aggregateLines(
    (order.orderItems || []).map((item) => ({
        productId: item.productId,
        quantity: normalizeQuantity(item.quantity),
    }))
)

const formatStockError = (message) => {
    const match = String(message || "").match(/Stock insuficiente: (\[.*\])$/)
    if (!match) return message || "No se pudo actualizar el stock"
    try {
        const details = JSON.parse(match[1])
        const description = details.map((item) =>
            `${item.productId} (necesarias ${item.required}, disponibles ${item.available})`
        ).join(", ")
        return `Stock insuficiente: ${description}`
    } catch {
        return message
    }
}

async function reserveLocalStock(order) {
    const lines = linesFromOrder(order)
    if (!lines.length) return []
    const products = await Promise.all(lines.map((line) => fetchProduct(line.productId)))
    const missing = lines
        .map((line, index) => ({ line, product: products[index] }))
        .filter(({ line, product }) => !product || Number(product.stock ?? 0) < line.quantity)

    if (missing.length) {
        const description = missing.map(({ line, product }) =>
            `${product?.name || line.productId} (necesarias ${line.quantity}, disponibles ${product?.stock ?? 0})`
        ).join(", ")
        throw new Error(`Stock insuficiente: ${description}`)
    }

    for (let index = 0; index < lines.length; index += 1) {
        await setProductStock(lines[index].productId, Number(products[index].stock) - lines[index].quantity)
    }

    return lines.map(({ productId, quantity }) => ({ productId, quantity, phase: "reserved" }))
}

export async function fetchOrders(client = supabase) {
    if (isSupabaseConfigured) {
        const { data, error } = await client
            .from(TABLES.orders)
            .select(ORDER_SELECT)
            .order("createdAt", { ascending: false })
        if (error) throw error
        return data
    }
    return getMemoryOrders().map((order) => ({ ...order }))
}

export async function fetchOrdersByGuestToken(guestToken, client = supabase) {
    if (!guestToken) return []
    if (isSupabaseConfigured) {
        const { data, error } = await client
            .from(TABLES.orders)
            .select(ORDER_SELECT)
            .eq("contact->>guestToken", guestToken)
            .order("createdAt", { ascending: false })
        if (error) throw error
        return data
    }
    return getMemoryOrders()
        .filter((order) => order.contact?.guestToken === guestToken)
        .map((order) => ({ ...order }))
}

async function fetchOrderById(id, client = supabase) {
    if (isSupabaseConfigured) {
        const { data, error } = await client
            .from(TABLES.orders)
            .select(ORDER_SELECT)
            .eq("id", id)
            .single()
        if (error) throw error
        return data
    }
    return getMemoryOrders().find((order) => order.id === id) ?? null
}

export async function updateOrderStatus(id, status, client = supabase) {
    if (isSupabaseConfigured) {
        const { error } = await client.rpc("apply_order_stock_status", {
            p_order_id: id,
            p_status: status,
        })
        if (error) throw new Error(formatStockError(error.message))
        return fetchOrderById(id, client)
    }

    const current = getMemoryOrders().find((order) => order.id === id)
    if (!current) throw new Error("Pedido no encontrado")

    const willDeliver = status === "DELIVERED"
    const now = new Date().toISOString()
    const adjustments = (Array.isArray(current.stockAdjustments) ? current.stockAdjustments : [])
        .map((item) => ({
            productId: item.productId,
            quantity: normalizeQuantity(item.quantity),
            phase: item.phase === "sold" ? "sold" : "reserved",
        }))
        .filter((item) => item.productId && item.quantity > 0)
    const hasReserved = adjustments.some((item) => item.phase === "reserved")
    const hasSold = adjustments.some((item) => item.phase === "sold")

    const persist = (changes) => {
        const updated = { ...current, ...changes, updatedAt: now }
        saveMemoryOrders(getMemoryOrders().map((order) => order.id === id ? updated : order))
        return updated
    }

    if (willDeliver) {
        if (hasSold) return persist({ status })
        if (hasReserved) {
            return persist({ status, stockAdjustments: adjustments.map((item) => ({ ...item, phase: "sold" })) })
        }
        const sold = await reserveLocalStock(current)
        return persist({ status, stockAdjustments: sold.map((item) => ({ ...item, phase: "sold" })) })
    }

    if (status === "CANCELLED" && current.status !== "CANCELLED") {
        for (const item of adjustments.filter((entry) => entry.phase === "reserved")) {
            const product = await fetchProduct(item.productId)
            if (product) {
                await setProductStock(item.productId, Number(product.stock ?? 0) + item.quantity)
            }
        }
        return persist({ status, stockAdjustments: [] })
    }

    if (current.status === "CANCELLED" && status !== "CANCELLED" && !adjustments.length) {
        return persist({ status, stockAdjustments: await reserveLocalStock(current) })
    }

    return persist({ status })
}

async function firstStoreId(client = supabase) {
    const { data, error } = await client
        .from(TABLES.stores)
        .select("id")
        .order("createdAt", { ascending: true })
        .limit(1)
        .maybeSingle()
    if (error) throw error
    return data?.id ?? null
}

export async function createOrder({
    items = [],
    address,
    contact = {},
    total = 0,
    totalUsd,
    totalBs,
    exchangeRate,
    rateType = "paralelo",
    rates = {},
}, client = supabase) {
    if (!items.length) throw new Error("El carrito está vacío")

    const now = new Date().toISOString()
    const orderId = `FMC-${String(Date.now()).slice(-6)}`
    const name = contact.name || address?.name || "Cliente"
    const email = contact.email || ""
    const phone = contact.phone || address?.phone || ""

    const usdTotal = roundMoney(Number(totalUsd ?? total ?? 0))
    const bsTotal = totalBs == null ? 0 : roundMoney(Number(totalBs))
    const effectiveRate = exchangeRate == null
        ? (usdTotal > 0 && bsTotal > 0 ? bsTotal / usdTotal : 0)
        : roundRate(Number(exchangeRate))

    const contactData = {
        name,
        email,
        phone,
        ...(contact.guestToken ? { guestToken: contact.guestToken } : {}),
    }
    const addressData = {
        ...(address || {}),
        id: address?.id ?? `addr_${Date.now()}`,
        name,
        email: email || address?.email || "",
        phone: phone || address?.phone || "",
        createdAt: address?.createdAt ?? now,
    }
    const orderItems = items.map((item) => {
        const itemRateType = item.rateType || "paralelo"
        const rate = getRate(rates, itemRateType) ?? roundRate(Number(item.exchangeRate || 0))
        return {
            orderId,
            productId: item.id,
            quantity: item.quantity,
            price: item.price,
            priceBs: rate > 0 ? roundMoney(Number(item.price) * rate) : 0,
            exchangeRate: roundRate(rate),
            rateType: itemRateType,
            product: item,
        }
    })

    const validOrderItems = orderItems.filter((item) => normalizeQuantity(item.quantity) > 0)
    if (!validOrderItems.length) throw new Error("El carrito está vacío")

    if (isSupabaseConfigured) {
        await client.from(TABLES.users).upsert(
            { id: DEFAULT_USER_ID, name, email: email || "sin-correo@fiomec.com" },
            { onConflict: "id" }
        )

        let addressId = address?.id
        let createdAddressId = null
        if (!addressId) {
            addressId = addressData.id
            createdAddressId = addressData.id
            const { error: addressError } = await client.from(TABLES.addresses).insert({
                id: addressId,
                userId: DEFAULT_USER_ID,
                name,
                email,
                street: address?.street || "",
                city: address?.city || "",
                state: address?.state || "",
                zip: String(address?.zip || ""),
                country: address?.country || "Venezuela",
                phone,
            })
            if (addressError) throw addressError
        }

        const storeId = items.find((item) => item.storeId)?.storeId || await firstStoreId(client)
        if (!storeId) throw new Error("No hay una tienda registrada para asignar el pedido")

        const { error: orderError } = await client.from(TABLES.orders).insert({
            id: orderId,
            total: usdTotal,
            totalUsd: usdTotal,
            totalBs: bsTotal,
            exchangeRate: effectiveRate,
            rateType,
            status: "ORDER_PLACED",
            userId: DEFAULT_USER_ID,
            storeId,
            addressId,
            isPaid: false,
            contact: contactData,
            soldItems: [],
            stockAdjustments: [],
            attentionType: null,
            attendedAt: null,
            createdAt: now,
            updatedAt: now,
        })
        if (orderError) throw orderError

        const { error: itemsError } = await client.from(TABLES.orderItems).insert(
            validOrderItems.map((item) => ({
                orderId,
                productId: item.productId,
                quantity: item.quantity,
                price: item.price,
                priceBs: item.priceBs,
                exchangeRate: item.exchangeRate,
                rateType: item.rateType,
            }))
        )
        if (itemsError) throw itemsError

        const { error: reserveError } = await client.rpc("reserve_order_stock", {
            p_order_id: orderId,
        })
        if (reserveError) {
            await client.from(TABLES.orders).delete().eq("id", orderId)
            if (createdAddressId) {
                await client.from(TABLES.addresses).delete().eq("id", createdAddressId)
            }
            throw new Error(formatStockError(reserveError.message))
        }

        const { data, error } = await client
            .from(TABLES.orders)
            .select(ORDER_SELECT)
            .eq("id", orderId)
            .single()
        if (error) throw error
        return data
    }

    const stockAdjustments = await reserveLocalStock({ orderItems: validOrderItems })

    const order = {
        id: orderId,
        total: usdTotal,
        totalUsd: usdTotal,
        totalBs: bsTotal,
        exchangeRate: effectiveRate,
        rateType,
        status: "ORDER_PLACED",
        isPaid: false,
        createdAt: now,
        updatedAt: now,
        contact: contactData,
        user: { id: DEFAULT_USER_ID, name, email },
        address: addressData,
        orderItems: validOrderItems,
        soldItems: [],
        stockAdjustments,
        attentionType: null,
        attendedAt: null,
    }

    saveMemoryOrders([order, ...getMemoryOrders()])
    return order
}

export async function attendOrder(id, soldItems = [], client = supabase) {
    const normalized = soldItems
        .map((item) => ({
            productId: item.productId,
            name: item.name || "",
            price: Number(item.price) || 0,
            quantity: Math.max(0, Math.floor(Number(item.quantity) || 0)),
        }))
        .filter((item) => item.quantity > 0)

    if (!normalized.length) {
        throw new Error("Selecciona al menos un repuesto vendido")
    }

    let order
    if (isSupabaseConfigured) {
        const { data, error } = await client
            .from(TABLES.orders)
            .select(ORDER_SELECT)
            .eq("id", id)
            .maybeSingle()
        if (error) throw error
        order = data
    } else {
        order = getMemoryOrders().find((item) => item.id === id)
    }

    if (!order) throw new Error("Pedido no encontrado")

    const soldById = Object.fromEntries(normalized.map((item) => [item.productId, item.quantity]))
    const attentionType = (order.orderItems || []).every((item) => (soldById[item.productId] || 0) >= item.quantity)
        ? "FULL"
        : "PARTIAL"
    const soldTotal = roundMoney(normalized.reduce((sum, item) => sum + item.price * item.quantity, 0))
    const now = new Date().toISOString()
    const payload = {
        status: "CONFIRMED",
        soldItems: normalized,
        soldTotal,
        attentionType,
        attendedAt: now,
        updatedAt: now,
    }

    if (isSupabaseConfigured) {
        const { data, error } = await client
            .from(TABLES.orders)
            .update(payload)
            .eq("id", id)
            .select(ORDER_SELECT)
            .single()
        if (error) throw error
        return data
    }

    saveMemoryOrders(getMemoryOrders().map((item) => item.id === id ? { ...item, ...payload } : item))
    return getMemoryOrders().find((item) => item.id === id)
}
