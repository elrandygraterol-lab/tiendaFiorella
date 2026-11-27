import { dummyStoreData, storesDummyData } from "@/assets/assets"
import { TABLES, isSupabaseConfigured, supabase } from "@/lib/supabase"
import { readCache, writeCache } from "@/lib/data/localCache"

const STORES_STORAGE_KEY = "fiomec:stores"

let memoryStores = null

const getMemoryStores = () => {
    if (!memoryStores) {
        const stored = readCache(STORES_STORAGE_KEY, null)
        if (Array.isArray(stored)) {
            memoryStores = stored
        } else {
            memoryStores = storesDummyData.map((store) => ({ ...store }))
            if (!memoryStores.some((store) => store.id === dummyStoreData.id)) {
                memoryStores = [dummyStoreData, ...memoryStores]
            }
        }
    }
    return memoryStores
}

const saveMemoryStores = (stores) => {
    memoryStores = stores
    writeCache(STORES_STORAGE_KEY, stores)
}

const normalizeStore = (store) => ({
    ...store,
    logo: store.logo || dummyStoreData.logo,
    user: store.user ?? dummyStoreData.user,
})

export async function fetchStores(client = supabase) {
    if (isSupabaseConfigured) {
        const { data, error } = await client
            .from(TABLES.stores)
            .select("*, user:users(*)")
            .order("createdAt", { ascending: false })
        if (error) throw error
        return data.map(normalizeStore)
    }
    return getMemoryStores().map((store) => ({ ...store }))
}

export async function fetchPendingStores() {
    const stores = await fetchStores()
    return stores.filter((store) => store.status === "pending")
}

export async function fetchStoreByUsername(username, client = supabase) {
    if (isSupabaseConfigured) {
        const { data, error } = await client
            .from(TABLES.stores)
            .select("*, user:users(*)")
            .eq("username", username)
            .maybeSingle()
        if (error) throw error
        return data ? normalizeStore(data) : null
    }
    return getMemoryStores().find((store) => store.username === username) ?? null
}

export async function createStore(store, client = supabase) {
    const suffix = Math.random().toString(36).slice(2, 8)
    if (isSupabaseConfigured) {
        const now = new Date().toISOString()
        const userId = store.userId || `user_${Date.now()}_${suffix}`
        const { error: userError } = await client
            .from(TABLES.users)
            .insert({
                id: userId,
                name: store.name,
                email: store.email,
                image: store.logo || null,
                cart: {},
            })
        if (userError) throw userError

        const row = {
            ...store,
            id: store.id || `store_${Date.now()}_${suffix}`,
            userId,
            status: store.status || "pending",
            isActive: store.isActive ?? false,
            logo: store.logo || null,
            createdAt: now,
            updatedAt: now,
        }
        const { data, error } = await client
            .from(TABLES.stores)
            .insert(row)
            .select("*, user:users(*)")
            .single()
        if (error) {
            await client.from(TABLES.users).delete().eq("id", userId)
            throw error
        }
        return normalizeStore(data)
    }

    const created = normalizeStore({
        ...store,
        id: store.id || `store_${Date.now()}_${suffix}`,
        user: { id: store.userId || `user_${Date.now()}_${suffix}`, name: store.name, email: store.email, cart: {} },
        status: store.status || "pending",
        isActive: store.isActive ?? false,
        createdAt: new Date().toISOString(),
    })
    saveMemoryStores([created, ...getMemoryStores()])
    return created
}

export async function updateStoreStatus(id, status, client = supabase) {
    if (isSupabaseConfigured) {
        const { data, error } = await client
            .from(TABLES.stores)
            .update({ status, updatedAt: new Date().toISOString() })
            .eq("id", id)
            .select("*, user:users(*)")
            .single()
        if (error) throw error
        return normalizeStore(data)
    }
    saveMemoryStores(getMemoryStores().map((store) => store.id === id ? { ...store, status } : store))
    return getMemoryStores().find((store) => store.id === id)
}

export async function toggleStoreActive(id, isActive, client = supabase) {
    if (isSupabaseConfigured) {
        const { data, error } = await client
            .from(TABLES.stores)
            .update({ isActive, updatedAt: new Date().toISOString() })
            .eq("id", id)
            .select("*, user:users(*)")
            .single()
        if (error) throw error
        return normalizeStore(data)
    }
    saveMemoryStores(getMemoryStores().map((store) => store.id === id ? { ...store, isActive } : store))
    return getMemoryStores().find((store) => store.id === id)
}
