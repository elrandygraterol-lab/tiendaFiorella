export async function fetchExchangeRates({ refresh = false } = {}) {
    const query = refresh ? "?refresh=1" : ""
    const response = await fetch(`/api/exchange-rates${query}`, { cache: "no-store" })
    if (!response.ok) throw new Error("No se pudo obtener la tasa de cambio")
    return response.json()
}
