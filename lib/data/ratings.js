import { dummyRatingsData } from "@/assets/assets"
import { TABLES, isSupabaseConfigured, supabase } from "@/lib/supabase"
import { readCache, writeCache } from "@/lib/data/localCache"

const RATINGS_STORAGE_KEY = "fiomec:ratings"

let memoryRatings = null

const getMemoryRatings = () => {
    if (!memoryRatings) {
        memoryRatings = readCache(RATINGS_STORAGE_KEY, dummyRatingsData.map((rating) => ({ ...rating })))
    }
    return memoryRatings
}

const saveMemoryRatings = (ratings) => {
    memoryRatings = ratings
    writeCache(RATINGS_STORAGE_KEY, ratings)
}

const RATING_SELECT = "*, user:users(*), product:products(*)"

export async function fetchRatings(client = supabase) {
    if (isSupabaseConfigured) {
        const { data, error } = await client
            .from(TABLES.ratings)
            .select(RATING_SELECT)
            .order("createdAt", { ascending: false })
        if (error) throw error
        return data
    }
    return getMemoryRatings().map((rating) => ({ ...rating }))
}

export async function createRating(rating, client = supabase) {
    if (isSupabaseConfigured) {
        const payload = {
            ...rating,
            id: rating.id || `rat_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
            createdAt: rating.createdAt || new Date().toISOString(),
            updatedAt: rating.updatedAt || new Date().toISOString(),
        }
        const { data, error } = await client
            .from(TABLES.ratings)
            .insert(payload)
            .select(RATING_SELECT)
            .single()
        if (error) throw error
        return data
    }
    const created = { id: `rat_${Date.now()}`, createdAt: new Date().toISOString(), ...rating }
    saveMemoryRatings([created, ...getMemoryRatings()])
    return created
}

export async function deleteRating(id, client = supabase) {
    if (isSupabaseConfigured) {
        const { error } = await client.from(TABLES.ratings).delete().eq("id", id)
        if (error) throw error
        return true
    }
    saveMemoryRatings(getMemoryRatings().filter((rating) => rating.id !== id))
    return true
}
