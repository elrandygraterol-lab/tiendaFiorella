'use client'
import { Suspense, useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import Loading from "@/components/Loading"
import { fetchOrders } from "@/lib/data/orders"
import { postJson } from "@/lib/apiClient"
import { formatBs, formatUsd, rateLabel } from "@/lib/money"
import { formatWhatsappNumber, normalizeWhatsappNumber } from "@/lib/phone"
import { toast } from "react-hot-toast"

function AdminOrders() {
    const searchParams = useSearchParams()
    const orderFromUrl = searchParams.get("order")
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [selectedOrder, setSelectedOrder] = useState(null)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [notificationOrder, setNotificationOrder] = useState(null)

    const statusLabels = { ORDER_PLACED: 'Pedido realizado', PROCESSING: 'En proceso', SHIPPED: 'Enviado', DELIVERED: 'Entregado' }
    const formatStatus = (status) => statusLabels[status] || status
    const getEmail = (order) => order?.contact?.email || order?.user?.email || order?.address?.email || ""
    const getPhone = (order) => order?.contact?.phone || order?.address?.phone || ""


    const loadOrders = async () => {
        try {
            setOrders(await fetchOrders())
        } catch (error) {
            toast.error(error?.message || "No se pudieron cargar los pedidos")
        } finally {
            setLoading(false)
        }
    }

    const handleUpdateOrderStatus = async (orderId, status) => {
        try {
            const updated = await postJson('/api/admin/actions', { action: 'order.status', payload: { id: orderId, status } })
            setOrders(prev => prev.map(order => order.id === orderId ? updated : order))
            setSelectedOrder(prev => prev?.id === orderId ? updated : prev)
            toast.success("Estado del pedido actualizado")
        } catch (error) {
            toast.error(error?.message || "No se pudo actualizar el pedido")
        }
    }

    const openModal = (order) => {
        setSelectedOrder(order)
        setIsModalOpen(true)
    }

    const closeModal = () => {
        setSelectedOrder(null)
        setIsModalOpen(false)
    }

    const openNotification = (order) => setNotificationOrder(order)
    const closeNotification = () => setNotificationOrder(null)

    const notificationMessage = (order) => {
        const name = order?.contact?.name || order?.user?.name || "cliente"
        return `Hola ${name}, tu pedido ${order.id} está ${formatStatus(order.status).toLowerCase()}. Si tienes alguna duda, responde a este mensaje.`
    }

    const notifyByWhatsapp = (order) => {
        const phone = normalizeWhatsappNumber(getPhone(order))
        const url = `https://wa.me/${phone}?text=${encodeURIComponent(notificationMessage(order))}`
        window.open(url, '_blank', 'noopener,noreferrer')
        closeNotification()
    }

    const notifyByEmail = (order) => {
        const subject = `Actualización de tu pedido ${order.id}`
        const body = `${notificationMessage(order)}\n\nGracias por comprar en FIOMEC.`
        window.location.href = `mailto:${getEmail(order)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
        closeNotification()
    }

    useEffect(() => {
        loadOrders()
    }, [])

    useEffect(() => {
        if (loading || !orderFromUrl) return
        const found = orders.find(order => order.id === orderFromUrl)
        if (found) {
            setSelectedOrder(found)
            setIsModalOpen(true)
        }
    }, [loading, orderFromUrl, orders])

    if (loading) return <Loading />

    return (
        <>
            <h1 className="text-xl text-slate-500 mb-3">Pedidos <span className="text-slate-800 font-medium">de la tienda</span></h1>
            {orders.length === 0 ? (
                <p>No se encontraron pedidos</p>
            ) : (
                <div className="overflow-x-auto max-w-5xl rounded-md shadow border border-gray-200">
                    <table className="w-full text-xs text-left text-gray-600">
                        <thead className="bg-gray-50 text-gray-700 text-[11px] uppercase tracking-wider">
                            <tr>
                                {["N.º", "Cliente", "Total (USD / Bs)", "Estado", "Fecha", "Notificar"].map((heading, i) => (
                                    <th key={i} className="px-3 py-2 whitespace-nowrap">{heading}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {orders.map((order, index) => (
                                <tr
                                    key={order.id}
                                    className="hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
                                    onClick={() => openModal(order)}
                                >
                                    <td className="pl-4 text-green-600" >
                                        {index + 1}
                                    </td>
                                    <td className="px-3 py-2">{order.user?.name}</td>
                                    <td className="px-3 py-2 font-medium text-slate-800 whitespace-nowrap">
                                        <p>{formatUsd(order.totalUsd ?? order.total)}</p>
                                        <p className="text-[11px] text-green-700">{formatBs(order.totalBs)}</p>
                                        {order.rateType && <p className="text-[10px] text-slate-400">{rateLabel(order.rateType)}</p>}
                                    </td>
                                    <td className="px-3 py-2" onClick={(e) => { e.stopPropagation() }}>
                                        <select
                                            value={order.status}
                                            onChange={e => handleUpdateOrderStatus(order.id, e.target.value)}
                                            className="border-gray-300 rounded text-[11px] py-1 focus:ring focus:ring-blue-200"
                                        >
                                            <option value="ORDER_PLACED">PEDIDO REALIZADO</option>
                                            <option value="PROCESSING">EN PROCESO</option>
                                            <option value="SHIPPED">ENVIADO</option>
                                            <option value="DELIVERED">ENTREGADO</option>
                                        </select>
                                    </td>
                                    <td className="px-3 py-2 text-gray-500 whitespace-nowrap">
                                        {new Date(order.createdAt).toLocaleString('es-ES', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                                    </td>
                                    <td className="px-3 py-2" onClick={(e) => { e.stopPropagation() }}>
                                        <button type="button" onClick={() => openNotification(order)} className="border border-slate-300 rounded px-2 py-1 text-slate-600 hover:bg-slate-100 transition-colors">
                                            Notificar
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal */}
            {isModalOpen && selectedOrder && (
                <div onClick={closeModal} className="fixed inset-0 flex items-center justify-center bg-black/50 text-slate-700 text-sm backdrop-blur-xs z-50" >
                    <div onClick={e => e.stopPropagation()} className="bg-white rounded-lg shadow-lg max-w-2xl w-full p-5 relative">
                        <h2 className="text-lg font-semibold text-slate-900 mb-3 text-center">
                            Detalles del pedido
                        </h2>

                        {/* Customer Details */}
                        <div className="mb-3">
                            <h3 className="font-semibold mb-2">Datos del cliente</h3>
                            <p><span className="text-green-700">Nombre:</span> {selectedOrder.contact?.name || selectedOrder.user?.name}</p>
                            <p><span className="text-green-700">Correo:</span> {selectedOrder.contact?.email || selectedOrder.user?.email || "—"}</p>
                            <p><span className="text-green-700">Teléfono:</span> {selectedOrder.contact?.phone || selectedOrder.address?.phone || "—"}</p>
                            <p><span className="text-green-700">Dirección:</span> {`${selectedOrder.address?.street}, ${selectedOrder.address?.city}, ${selectedOrder.address?.state}, ${selectedOrder.address?.zip}, ${selectedOrder.address?.country}`}</p>
                        </div>

                        {/* Products */}
                        <div className="mb-3">
                            <h3 className="font-semibold mb-2">Repuestos</h3>
                            <div className="space-y-2">
                                {(selectedOrder.orderItems || []).map((item, i) => (
                                    <div key={i} className="flex items-center gap-4 border border-slate-100 shadow rounded p-2">
                                        <img
                                            src={item.product?.images?.[0]?.src || item.product?.images?.[0]}
                                            alt={item.product?.name}
                                            className="w-12 h-12 object-contain rounded"
                                        />
                                        <div className="flex-1">
                                            <p className="text-slate-800">{item.product?.name || item.productId}</p>
                                            <p>Cant.: {item.quantity} · {rateLabel(item.rateType || selectedOrder.rateType)}</p>
                                            <p>Precio: {formatUsd(item.price)} / {formatBs(item.priceBs)}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Totales y estado */}
                        <div className="mb-3">
                            <p><span className="text-green-700">Total:</span> {formatUsd(selectedOrder.totalUsd ?? selectedOrder.total)} / {formatBs(selectedOrder.totalBs)}</p>
                            {selectedOrder.exchangeRate && <p><span className="text-green-700">Tasa:</span> {rateLabel(selectedOrder.rateType)} ({formatBs(selectedOrder.exchangeRate)}/USD)</p>}
                            <p><span className="text-green-700">Estado:</span> {formatStatus(selectedOrder.status)}</p>
                            <p><span className="text-green-700">Fecha del pedido:</span> {new Date(selectedOrder.createdAt).toLocaleString('es-ES')}</p>
                        </div>

                        {/* Actions */}
                        <div className="flex justify-end">
                            <button onClick={closeModal} className="px-3 py-1.5 bg-slate-200 rounded hover:bg-slate-300" >
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {notificationOrder && (
                <div onClick={closeNotification} className="fixed inset-0 flex items-center justify-center bg-black/50 text-slate-700 text-sm backdrop-blur-xs z-50">
                    <div onClick={e => e.stopPropagation()} className="bg-white rounded-lg shadow-lg w-full max-w-sm p-5">
                        <h2 className="text-lg font-semibold text-slate-900">Notificar pedido {notificationOrder.id}</h2>
                        <p className="text-xs text-slate-500 mt-1">Estado actual: {formatStatus(notificationOrder.status)}</p>
                        <div className="flex flex-col gap-2 mt-4">
                            <button
                                type="button"
                                disabled={!getEmail(notificationOrder).trim()}
                                onClick={() => notifyByEmail(notificationOrder)}
                                className="w-full border border-slate-300 rounded-md px-3 py-2 text-left disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
                            >
                                <span className="font-medium">Por correo</span>
                                <span className="block text-xs text-slate-500">{getEmail(notificationOrder).trim() || 'Sin correo registrado'}</span>
                            </button>
                            <button
                                type="button"
                                disabled={!normalizeWhatsappNumber(getPhone(notificationOrder))}
                                onClick={() => notifyByWhatsapp(notificationOrder)}
                                className="w-full border border-slate-300 rounded-md px-3 py-2 text-left disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 transition-colors"
                            >
                                <span className="font-medium">Por WhatsApp</span>
                                <span className="block text-xs text-slate-500">{formatWhatsappNumber(getPhone(notificationOrder)) || 'Sin teléfono registrado'}</span>
                            </button>
                        </div>
                        <button type="button" onClick={closeNotification} className="mt-4 text-xs text-slate-500 underline">Cancelar</button>
                    </div>
                </div>
            )}
        </>
    )
}

export default function AdminOrdersPage() {
    return <Suspense fallback={<Loading />}><AdminOrders /></Suspense>
}
