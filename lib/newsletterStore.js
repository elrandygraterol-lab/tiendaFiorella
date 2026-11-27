import fs from "node:fs/promises"
import path from "node:path"
import { TABLES } from "@/lib/supabase"
import { isServerSupabaseConfigured, supabaseServer } from "@/lib/supabaseServer"

const NEWSLETTERS_DIR = path.join(process.cwd(), "data")
const NEWSLETTERS_FILE = path.join(NEWSLETTERS_DIR, "newsletters.json")

let writeQueue = Promise.resolve()

export function normalizeNewsletterEmail(email) {
    return typeof email === "string" ? email.trim().toLowerCase() : ""
}

export function isValidNewsletterEmail(email) {
    return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

const normalizeRows = (rows) => {
    const seen = new Set()
    return rows
        .map((item) => ({
            id: item?.id || normalizeNewsletterEmail(item?.email),
            email: normalizeNewsletterEmail(item?.email),
            createdAt: item?.createdAt || new Date().toISOString(),
        }))
        .filter((item) => {
            if (!isValidNewsletterEmail(item.email) || seen.has(item.email)) return false
            seen.add(item.email)
            return true
        })
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

async function readLocalNewsletters() {
    try {
        const raw = await fs.readFile(NEWSLETTERS_FILE, "utf8")
        const parsed = JSON.parse(raw)
        return Array.isArray(parsed) ? normalizeRows(parsed) : []
    } catch {
        return []
    }
}

export async function readNewsletters() {
    if (isServerSupabaseConfigured) {
        const { data, error } = await supabaseServer
            .from(TABLES.newsletters)
            .select("id, email, createdAt")
            .order("createdAt", { ascending: false })
        if (!error) return normalizeRows(data)
    }
    return readLocalNewsletters()
}

export async function addNewsletter(email) {
    if (!isValidNewsletterEmail(email)) {
        throw new Error("Correo electrónico inválido")
    }

    if (isServerSupabaseConfigured) {
        const findNewsletter = async () => {
            const { data } = await supabaseServer
                .from(TABLES.newsletters)
                .select("id, email, createdAt")
                .eq("email", email)
                .maybeSingle()
            return data ? normalizeRows([data])[0] : null
        }

        const existing = await findNewsletter()
        if (existing) return { newsletter: existing, created: false }

        const newsletter = {
            id: globalThis.crypto?.randomUUID?.() ?? `newsletter_${Date.now()}`,
            email,
            createdAt: new Date().toISOString(),
        }
        const { error } = await supabaseServer.from(TABLES.newsletters).insert(newsletter)
        if (error) {
            if (error.code === "23505") {
                const duplicate = await findNewsletter()
                if (duplicate) return { newsletter: duplicate, created: false }
            }
            throw error
        }
        return { newsletter, created: true }
    }

    const task = writeQueue.then(async () => {
        const newsletters = await readLocalNewsletters()
        const existing = newsletters.find((item) => item.email === email)

        if (existing) {
            return { newsletter: existing, created: false }
        }

        const newsletter = {
            id: globalThis.crypto?.randomUUID?.() ?? `newsletter_${Date.now()}`,
            email,
            createdAt: new Date().toISOString(),
        }

        await fs.mkdir(NEWSLETTERS_DIR, { recursive: true })
        await fs.writeFile(
            NEWSLETTERS_FILE,
            JSON.stringify([newsletter, ...newsletters], null, 2),
            "utf8"
        )

        return { newsletter, created: true }
    })

    writeQueue = task.catch(() => {})
    return task
}
