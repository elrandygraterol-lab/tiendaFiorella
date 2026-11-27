import { couponDummyData } from "@/assets/assets"
import { TABLES, isSupabaseConfigured, supabase } from "@/lib/supabase"
import { readCache, writeCache } from "@/lib/data/localCache"

const COUPONS_STORAGE_KEY = "fiomec:coupons"

let memoryCoupons = null

const getMemoryCoupons = () => {
    if (!memoryCoupons) {
        memoryCoupons = readCache(COUPONS_STORAGE_KEY, couponDummyData.map((coupon) => ({ ...coupon })))
    }
    return memoryCoupons
}

const saveMemoryCoupons = (coupons) => {
    memoryCoupons = coupons
    writeCache(COUPONS_STORAGE_KEY, coupons)
}

export async function fetchCoupons(client = supabase) {
    if (isSupabaseConfigured) {
        const { data, error } = await client
            .from(TABLES.coupons)
            .select("*")
            .order("createdAt", { ascending: false })
        if (error) throw error
        return data
    }
    return getMemoryCoupons().map((coupon) => ({ ...coupon }))
}

export async function createCoupon(coupon, client = supabase) {
    if (isSupabaseConfigured) {
        const { data, error } = await client
            .from(TABLES.coupons)
            .insert(coupon)
            .select()
            .single()
        if (error) throw error
        return data
    }
    const created = { ...coupon, createdAt: new Date().toISOString() }
    saveMemoryCoupons([created, ...getMemoryCoupons()])
    return created
}

export async function deleteCoupon(code, client = supabase) {
    if (isSupabaseConfigured) {
        const { error } = await client.from(TABLES.coupons).delete().eq("code", code)
        if (error) throw error
        return true
    }
    saveMemoryCoupons(getMemoryCoupons().filter((coupon) => coupon.code !== code))
    return true
}
