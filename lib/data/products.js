import { dummyStoreData, productDummyData } from "@/assets/assets"
import { PRODUCTS_TABLE, PRODUCT_IMAGES_BUCKET, TABLES, isSupabaseConfigured, supabase } from "@/lib/supabase"
import { readCache, writeCache } from "@/lib/data/localCache"
import { DEFAULT_RATE_TYPE, normalizeRateType } from "@/lib/money"

export const PRODUCTS_STORAGE_KEY = "fiomec:products"

let memoryProducts = null

const getMemoryProducts = () => {
    if (!memoryProducts) {
        memoryProducts = readCache(PRODUCTS_STORAGE_KEY, productDummyData.map((product) => ({ ...product })))
    }
    return memoryProducts
}

const saveMemoryProducts = (products) => {
    memoryProducts = products
    writeCache(PRODUCTS_STORAGE_KEY, products)
}

const dummyImagesById = Object.fromEntries(productDummyData.map((product) => [product.id, product.images]))

export const isSupabaseEnabled = isSupabaseConfigured

const normalizeStock = (product = {}) => {
    const raw = product.stock ?? (product.inStock === false ? 0 : 10)
    const value = Math.floor(Number(raw))
    return Number.isFinite(value) && value >= 0 ? value : 10
}

const withStock = (product) => {
    const stock = normalizeStock(product)
    return { ...product, stock, inStock: stock > 0 }
}

const normalizeStockPayload = (payload) => {
    if (payload.stock === undefined && payload.inStock === undefined) return payload
    const stock = normalizeStock(payload)
    return { ...payload, stock, inStock: stock > 0 }
}

const normalizeProduct = (product) => withStock({
    brand: "",
    model: "",
    reference: "",
    compatibility: "",
    warranty: "",
    rating: [],
    ...product,
    images: Array.isArray(product.images) && product.images.length
        ? product.images
        : (dummyImagesById[product.id] ?? []),
    store: product.store ?? dummyStoreData,
    rateType: normalizeRateType(product.rateType ?? DEFAULT_RATE_TYPE),
})

export async function fetchProducts(client = supabase) {
    if (isSupabaseConfigured) {
        const { data, error } = await client
            .from(PRODUCTS_TABLE)
            .select("*, store:stores(*)")
            .order("createdAt", { ascending: false })
        if (error) throw error
        return data.map(normalizeProduct)
    }
    return getMemoryProducts().map(normalizeProduct)
}

export async function fetchProductsByStore(storeId, client = supabase) {
    if (isSupabaseConfigured) {
        const { data, error } = await client
            .from(PRODUCTS_TABLE)
            .select("*, store:stores(*)")
            .eq("storeId", storeId)
        if (error) throw error
        return data.map(normalizeProduct)
    }
    return getMemoryProducts()
        .filter((product) => product.storeId === storeId || product.store?.id === storeId)
        .map(normalizeProduct)
}

export async function fetchProduct(id, client = supabase) {
    if (isSupabaseConfigured) {
        const { data, error } = await client
            .from(PRODUCTS_TABLE)
            .select("*, store:stores(*)")
            .eq("id", id)
            .maybeSingle()
        if (error) throw error
        return data ? normalizeProduct(data) : null
    }
    const product = getMemoryProducts().find((item) => item.id === id)
    return product ? normalizeProduct(product) : null
}

async function resolveStoreId(client = supabase) {
    const { data, error } = await client
        .from(TABLES.stores)
        .select("id")
        .order("createdAt", { ascending: true })
        .limit(1)
        .maybeSingle()
    if (error) throw error
    return data?.id ?? null
}

export async function createProduct(payload, client = supabase) {
    const stock = normalizeStock(payload)
    if (isSupabaseConfigured) {
        const storeId = payload.storeId ?? await resolveStoreId(client)
        if (!storeId) throw new Error("No hay una tienda registrada para asignar el repuesto")
        const row = {
            ...payload,
            id: payload.id ?? (globalThis.crypto?.randomUUID?.() ?? `prod_${Date.now()}`),
            storeId,
            stock,
            inStock: stock > 0,
        }
        const { data, error } = await client
            .from(PRODUCTS_TABLE)
            .insert(row)
            .select("*, store:stores(*)")
            .single()
        if (error) throw error
        return normalizeProduct(data)
    }
    const now = new Date().toISOString()
    const product = {
        id: `prod_${Date.now()}`,
        storeId: dummyStoreData.id,
        store: dummyStoreData,
        rating: [],
        createdAt: now,
        updatedAt: now,
        ...payload,
        stock,
        inStock: stock > 0,
    }
    saveMemoryProducts([product, ...getMemoryProducts()])
    return product
}

export async function updateProduct(id, payload, client = supabase) {
    const changes = normalizeStockPayload(payload)
    if (isSupabaseConfigured) {
        const { data, error } = await client
            .from(PRODUCTS_TABLE)
            .update(changes)
            .eq("id", id)
            .select("*, store:stores(*)")
            .single()
        if (error) throw error
        return normalizeProduct(data)
    }
    const nextProducts = getMemoryProducts().map((product) =>
        product.id === id ? { ...product, ...changes, updatedAt: new Date().toISOString() } : product
    )
    saveMemoryProducts(nextProducts)
    const updated = nextProducts.find((product) => product.id === id)
    return updated ? normalizeProduct(updated) : null
}

export async function deleteProduct(id, client = supabase) {
    if (isSupabaseConfigured) {
        const { error } = await client.from(PRODUCTS_TABLE).delete().eq("id", id)
        if (error) throw error
        return true
    }
    saveMemoryProducts(getMemoryProducts().filter((product) => product.id !== id))
    return true
}

export async function setProductStock(id, stock, client = supabase) {
    return updateProduct(id, { stock }, client)
}

export async function updateProductStock(id, stock, client = supabase) {
    return setProductStock(id, stock, client)
}

// Sin Supabase, guardamos la imagen como data URL reducida para que sobreviva
// a una recarga (un blob: URL muere al cerrar la pestaña).
async function fileToDataUrl(file, maxSide = 900) {
    const objectUrl = URL.createObjectURL(file)
    try {
        const image = await new Promise((resolve, reject) => {
            const img = new Image()
            img.onload = () => resolve(img)
            img.onerror = reject
            img.src = objectUrl
        })
        const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight))
        const canvas = document.createElement("canvas")
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height)
        const dataUrl = canvas.toDataURL("image/webp", 0.82)
        URL.revokeObjectURL(objectUrl)
        return dataUrl
    } catch {
        return objectUrl
    }
}

export async function uploadProductImage(file, client = supabase) {
    if (isSupabaseConfigured) {
        const path = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`
        const { error } = await client.storage.from(PRODUCT_IMAGES_BUCKET).upload(path, file)
        if (error) throw error
        const { data } = client.storage.from(PRODUCT_IMAGES_BUCKET).getPublicUrl(path)
        return data.publicUrl
    }
    return fileToDataUrl(file)
}
