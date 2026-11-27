import fs from "node:fs/promises"
import path from "node:path"
import { TABLES } from "@/lib/supabase"
import { isServerSupabaseConfigured, supabaseServer } from "@/lib/supabaseServer"

const DATA_DIR = path.join(process.cwd(), "data")
const RATES_FILE = path.join(DATA_DIR, "exchange-rates.json")
const API_URL = "https://ve.dolarapi.com/v1/dolares"
const TTL_MS = 5 * 60 * 1000

const EMPTY_RATES = {
    oficial: null,
    paralelo: null,
    fetchedAt: null,
    source: "unavailable",
}

const toPositiveNumber = (value) => {
    const number = Number(value)
    return Number.isFinite(number) && number > 0 ? number : null
}

const isValidRates = (rates) =>
    Boolean(rates && toPositiveNumber(rates.oficial) && toPositiveNumber(rates.paralelo))

const normalizeCachedRate = (row) => ({
    oficial: toPositiveNumber(row?.oficial),
    paralelo: toPositiveNumber(row?.paralelo),
    fetchedAt: row?.fetchedAt ?? null,
    source: "cache",
})

export async function readCachedRates() {
    if (isServerSupabaseConfigured) {
        const { data, error } = await supabaseServer
            .from(TABLES.exchangeRates)
            .select("oficial, paralelo, fetchedAt")
            .eq("id", "current")
            .maybeSingle()
        if (!error && data) return normalizeCachedRate(data)
    }

    try {
        const raw = await fs.readFile(RATES_FILE, "utf8")
        return normalizeCachedRate(JSON.parse(raw))
    } catch {
        return { ...EMPTY_RATES }
    }
}

const isFresh = (rates) => {
    const time = Date.parse(rates?.fetchedAt || "")
    return Number.isFinite(time) && Date.now() - time < TTL_MS
}

const pickRate = (items, fuente) => {
    const item = items.find((entry) => entry?.fuente === fuente && entry?.moneda === "USD")
    return toPositiveNumber(item?.promedio ?? item?.venta ?? item?.compra)
}

async function fetchLiveRates() {
    const response = await fetch(API_URL, {
        cache: "no-store",
        signal: AbortSignal.timeout(6000),
        headers: { Accept: "application/json" },
    })
    if (!response.ok) throw new Error(`DolarAPI respondió ${response.status}`)

    const payload = await response.json()
    if (!Array.isArray(payload)) throw new Error("Respuesta inválida de DolarAPI")

    const rates = {
        oficial: pickRate(payload, "oficial"),
        paralelo: pickRate(payload, "paralelo"),
        fetchedAt: new Date().toISOString(),
        source: "live",
    }
    if (!isValidRates(rates)) throw new Error("DolarAPI no devolvió tasas válidas")
    return rates
}

async function writeCachedRates(rates) {
    if (isServerSupabaseConfigured) {
        const { error } = await supabaseServer.from(TABLES.exchangeRates).upsert(
            {
                id: "current",
                oficial: rates.oficial,
                paralelo: rates.paralelo,
                fetchedAt: rates.fetchedAt,
            },
            { onConflict: "id" }
        )
        if (error) throw error
        return
    }

    await fs.mkdir(DATA_DIR, { recursive: true })
    await fs.writeFile(RATES_FILE, JSON.stringify(rates, null, 2), "utf8")
}

export async function getExchangeRates({ force = false } = {}) {
    const cached = await readCachedRates()

    if (!force && isValidRates(cached) && isFresh(cached)) {
        return cached
    }

    try {
        const live = await fetchLiveRates()
        try {
            await writeCachedRates(live)
        } catch {}
        return live
    } catch {
        if (isValidRates(cached)) return cached
        return { ...EMPTY_RATES }
    }
}
