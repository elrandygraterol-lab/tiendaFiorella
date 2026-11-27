import { isAdminRequest } from "@/lib/adminAuth"
import { getExchangeRates } from "@/lib/exchangeRates"

export const dynamic = "force-dynamic"

export async function GET(request) {
    const refresh = new URL(request.url).searchParams.get("refresh") === "1"
    if (refresh && !isAdminRequest(request)) {
        return Response.json({ error: "No autorizado" }, { status: 401 })
    }
    const rates = await getExchangeRates({ force: refresh })
    return Response.json(rates, { headers: { "Cache-Control": "no-store" } })
}
