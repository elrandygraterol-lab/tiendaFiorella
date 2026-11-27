export const RATE_TYPES = ["oficial", "paralelo"]
export const DEFAULT_RATE_TYPE = "paralelo"

const currencySymbol = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || "$"
const numberFormatter = new Intl.NumberFormat("es-VE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
})

const formatNumber = (value) => numberFormatter.format(Number(value || 0))

export const normalizeRateType = (type) => (RATE_TYPES.includes(type) ? type : DEFAULT_RATE_TYPE)

export const rateLabel = (type) => {
    if (type === "mixta") return "Tasa mixta"
    return normalizeRateType(type) === "oficial" ? "Dólar oficial" : "Dólar paralelo"
}

export const formatUsd = (value) => `${currencySymbol}${formatNumber(value)}`

export const getRate = (rates, type) => {
    const value = Number(rates?.[normalizeRateType(type)])
    return Number.isFinite(value) && value > 0 ? value : null
}

export const convertUsdToBs = (usd, rates, type) => {
    const rate = getRate(rates, type)
    const amount = Number(usd || 0)
    return rate == null ? null : amount * rate
}

export const formatBs = (value) => {
    if (value == null || !Number.isFinite(Number(value))) return "Tasa no disponible"
    return `Bs ${formatNumber(value)}`
}

export const formatRate = (value) => (value == null ? "Tasa no disponible" : `Bs ${formatNumber(value)} por USD`)

export const calculateCartTotals = (items = [], rates = {}) => {
    const lines = items.map((item) => {
        const rateType = normalizeRateType(item.rateType)
        const exchangeRate = getRate(rates, rateType)
        const lineUsd = Number(item.price || 0) * Number(item.quantity || 0)
        return {
            ...item,
            rateType,
            exchangeRate,
            lineUsd,
            lineBs: exchangeRate == null ? null : lineUsd * exchangeRate,
        }
    })

    const subtotalUsd = lines.reduce((sum, line) => sum + line.lineUsd, 0)
    const subtotalBs = lines.some((line) => line.lineBs == null)
        ? null
        : lines.reduce((sum, line) => sum + line.lineBs, 0)
    const rateTypes = [...new Set(lines.map((line) => line.rateType))]
    const rateType = rateTypes.length === 1 ? rateTypes[0] : (rateTypes.length === 0 ? DEFAULT_RATE_TYPE : "mixta")
    const exchangeRate = subtotalUsd > 0 && subtotalBs != null
        ? subtotalBs / subtotalUsd
        : (rateType === "mixta" ? null : getRate(rates, rateType))

    return { lines, subtotalUsd, subtotalBs, rateType, exchangeRate }
}
