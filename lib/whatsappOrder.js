import { formatBs, formatRate, formatUsd, rateLabel } from "@/lib/money"

export function formatMoney(value, currency = "$") {
    const amount = Number(value || 0)
    return `${currency}${amount.toLocaleString("es-VE", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`
}

export function buildOrderMessage(order, { adminUrl, currency = "$" } = {}) {
    const contact = order.contact || {}
    const address = order.address || {}
    const lines = []

    lines.push("*NUEVO PEDIDO — FIOMEC*")
    lines.push(`Pedido: ${order.id}`)
    lines.push(`Fecha: ${new Date(order.createdAt).toLocaleString("es-VE")}`)
    lines.push("")
    lines.push("*Repuestos solicitados*")
    order.orderItems.forEach((item) => {
        const lineUsd = Number(item.price) * item.quantity
        const lineBs = Number(item.priceBs || 0) * item.quantity
        lines.push(`• ${item.quantity}x ${item.product?.name || item.productId} — ${formatUsd(lineUsd)} / ${formatBs(lineBs)}`)
    })
    lines.push("")
    lines.push(`*Total: ${formatUsd(order.totalUsd ?? order.total)} / ${formatBs(order.totalBs || 0)}*`)
    if (order.exchangeRate) {
        lines.push(`Tasa (${rateLabel(order.rateType)}): ${formatRate(order.exchangeRate)}`)
    }
    lines.push("")
    lines.push("*Datos del cliente*")
    lines.push(`Nombre: ${contact.name || address.name || "No indicado"}`)
    if (contact.email) lines.push(`Correo: ${contact.email}`)
    if (contact.phone) lines.push(`WhatsApp: ${contact.phone}`)
    if (!contact.email && !contact.phone) lines.push("Contacto: no indicado")
    if (address.street) {
        lines.push(`Entrega: ${[address.street, address.city, address.state, address.zip, address.country].filter(Boolean).join(", ")}`)
    }
    lines.push("")
    lines.push("👉 *Gestionar este pedido:*")
    lines.push(adminUrl)

    return lines.join("\n")
}
