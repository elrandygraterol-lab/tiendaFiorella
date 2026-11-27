import { addressDummyData } from "@/assets/assets"
import { TABLES, isSupabaseConfigured, supabase } from "@/lib/supabase"

let memoryAddresses = [{ ...addressDummyData }]

export async function fetchAddresses(client = supabase) {
    if (isSupabaseConfigured) {
        const { data, error } = await client
            .from(TABLES.addresses)
            .select("*")
            .order("createdAt", { ascending: false })
        if (error) throw error
        return data
    }
    return memoryAddresses.map((address) => ({ ...address }))
}

export async function createAddress(address, client = supabase) {
    if (isSupabaseConfigured) {
        const payload = {
            ...address,
            id: address.id || `addr_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
            createdAt: address.createdAt || new Date().toISOString(),
        }
        const { data, error } = await client
            .from(TABLES.addresses)
            .insert(payload)
            .select()
            .single()
        if (error) throw error
        return data
    }
    const created = { id: `addr_${Date.now()}`, createdAt: new Date().toISOString(), ...address }
    memoryAddresses = [created, ...memoryAddresses]
    return created
}
