'use client'
import { dummyAdminDashboardData } from "@/assets/assets"
import Loading from "@/components/Loading"
import OrdersAreaChart from "@/components/OrdersAreaChart"
import { fetchAdminDashboard } from "@/lib/data/dashboard"
import { formatBs, formatUsd } from "@/lib/money"
import {
    CalendarRangeIcon,
    CircleDollarSignIcon,
    LayoutListIcon,
    PackageXIcon,
    ShieldCheckIcon,
    ShoppingBasketIcon,
    StarIcon,
    StoreIcon,
    TagsIcon,
    TicketPercentIcon,
} from "lucide-react"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"

const statusLabels = {
    ORDER_PLACED: 'Pedido realizado',
    PROCESSING: 'En proceso',
    SHIPPED: 'Enviado',
    DELIVERED: 'Entregado',
}

const emptyDashboard = {
    products: 0,
    revenue: 0,
    orders: 0,
    stores: 0,
    reviews: 0,
    coupons: 0,
    pendingStores: 0,
    outOfStock: [],
    byCategory: [],
    recentOrders: [],
    allOrders: [],
}

const imageSrc = (image) => (typeof image === 'string' ? image : image?.src)

export default function AdminDashboard() {

    const [loading, setLoading] = useState(true)
    const [range, setRange] = useState('all')
    const [dashboardData, setDashboardData] = useState(emptyDashboard)

    const primaryCards = [
        { title: 'Total de repuestos', value: dashboardData.products, icon: ShoppingBasketIcon },
        { title: 'Ingresos totales (USD)', value: formatUsd(dashboardData.revenueUsd ?? dashboardData.revenue), icon: CircleDollarSignIcon },
        { title: 'Total de pedidos', value: dashboardData.orders, icon: TagsIcon },
        { title: 'Total de tiendas', value: dashboardData.stores, icon: StoreIcon },
    ]

    const secondaryCards = [
        { title: 'Reseñas', value: dashboardData.reviews, href: '/admin/reviews', icon: StarIcon },
        { title: 'Cupones', value: dashboardData.coupons, href: '/admin/coupons', icon: TicketPercentIcon },
        { title: 'Ingresos (Bs)', value: formatBs(dashboardData.revenueBs), href: '/admin/orders', icon: CircleDollarSignIcon },
        { title: 'Tiendas por aprobar', value: dashboardData.pendingStores, href: '/admin/approve', icon: ShieldCheckIcon },
    ]

    const quickActions = [
        { name: 'Añadir repuesto', href: '/admin/products/new', icon: ShoppingBasketIcon },
        { name: 'Ver pedidos', href: '/admin/orders', icon: LayoutListIcon },
        { name: 'Aprobar tiendas', href: '/admin/approve', icon: ShieldCheckIcon },
        { name: 'Gestionar cupones', href: '/admin/coupons', icon: TicketPercentIcon },
    ]

    const ranges = [
        { label: '7 días', value: '7' },
        { label: '30 días', value: '30' },
        { label: 'Todo', value: 'all' },
    ]

    const maxCategory = Math.max(1, ...dashboardData.byCategory.map((item) => item.count))

    const filteredOrders = useMemo(() => {
        if (range === 'all') return dashboardData.allOrders
        const cutoff = Date.now() - Number(range) * 24 * 60 * 60 * 1000
        return dashboardData.allOrders.filter((order) => new Date(order.createdAt).getTime() >= cutoff)
    }, [dashboardData.allOrders, range])

    const fetchDashboardData = async () => {
        try {
            setDashboardData(await fetchAdminDashboard())
        } catch {
            setDashboardData(dummyAdminDashboardData)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchDashboardData()
    }, [])

    if (loading) return <Loading />

    return (
        <div className="w-full min-w-0 text-slate-500">
            <h1 className="text-xl sm:text-2xl">Panel <span className="text-slate-800 font-medium">Administrador</span></h1>

            {/* Primary cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 my-6">
                {
                    primaryCards.map((card, index) => (
                        <div key={index} className="flex items-center justify-between gap-3 border border-slate-200 p-3 sm:p-4 rounded-lg min-w-0">
                            <div className="flex flex-col gap-2 text-xs min-w-0">
                                <p className="truncate">{card.title}</p>
                                <b className="text-xl sm:text-2xl font-medium text-slate-700 truncate">{card.value}</b>
                            </div>
                            <card.icon size={40} className="w-10 h-10 p-2.5 shrink-0 text-slate-400 bg-slate-100 rounded-full" />
                        </div>
                    ))
                }
            </div>

            {/* Secondary cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mb-6">
                {
                    secondaryCards.map((card, index) => (
                        <Link key={index} href={card.href} className="flex items-center justify-between gap-2 border border-slate-200 p-3 sm:p-4 rounded-lg hover:border-slate-300 hover:bg-slate-50 transition min-w-0">
                            <div className="flex items-center gap-2 min-w-0">
                                <card.icon size={20} className="text-slate-400 shrink-0" />
                                <p className="text-sm truncate">{card.title}</p>
                            </div>
                            <b className="text-lg sm:text-xl font-medium text-slate-700 shrink-0">{card.value}</b>
                        </Link>
                    ))
                }
            </div>

            {/* Quick actions */}
            <div className="flex flex-wrap gap-2 mb-8">
                {
                    quickActions.map((action, index) => (
                        <Link key={index} href={action.href} className="flex items-center gap-2 border border-slate-300 hover:border-slate-700 hover:bg-slate-700 hover:text-white text-slate-600 text-xs sm:text-sm px-3 py-1.5 rounded-full transition">
                            <action.icon size={16} className="shrink-0" />
                            {action.name}
                        </Link>
                    ))
                }
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6 mb-8 min-w-0">
                {/* Recent orders */}
                <div className="xl:col-span-2 border border-slate-200 rounded-lg overflow-hidden min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 sm:py-4 border-b border-slate-200">
                        <h3 className="text-slate-800 font-medium">Pedidos recientes</h3>
                        <Link href="/admin/orders" className="text-xs text-slate-500 hover:text-slate-800">Ver todos</Link>
                    </div>
                    {
                        dashboardData.recentOrders.length === 0 ? (
                            <p className="p-4 text-sm">Aún no hay pedidos.</p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[520px] text-sm text-left">
                                    <thead className="text-xs text-slate-400 border-b border-slate-200">
                                        <tr>
                                            <th className="px-3 sm:px-5 py-2.5 sm:py-3 font-normal">Pedido</th>
                                            <th className="px-3 sm:px-5 py-2.5 sm:py-3 font-normal">Cliente</th>
                                            <th className="px-3 sm:px-5 py-2.5 sm:py-3 font-normal">Total</th>
                                            <th className="px-3 sm:px-5 py-2.5 sm:py-3 font-normal">Estado</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {
                                            dashboardData.recentOrders.map((order) => (
                                                <tr key={order.id} className="border-b border-slate-100 last:border-0">
                                                    <td className="px-3 sm:px-5 py-2.5 sm:py-3 text-slate-700">{order.id?.slice(-8)}</td>
                                                    <td className="px-3 sm:px-5 py-2.5 sm:py-3">{order.user?.name || 'Cliente'}</td>
                                                    <td className="px-3 sm:px-5 py-2.5 sm:py-3 text-slate-700">
                                                        <p>{formatUsd(order.totalUsd ?? order.total)}</p>
                                                        <p className="text-xs text-green-700">{formatBs(order.totalBs)}</p>
                                                    </td>
                                                    <td className="px-3 sm:px-5 py-2.5 sm:py-3">
                                                        <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full whitespace-nowrap">
                                                            {statusLabels[order.status] || order.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        }
                                    </tbody>
                                </table>
                            </div>
                        )
                    }
                </div>

                {/* Right column */}
                <div className="flex flex-col gap-4 sm:gap-6 min-w-0">
                    {/* Out of stock */}
                    <div className="border border-slate-200 rounded-lg overflow-hidden">
                        <div className="flex items-center gap-2 px-4 sm:px-5 py-3 sm:py-4 border-b border-slate-200">
                            <PackageXIcon size={16} className="text-slate-400 shrink-0" />
                            <h3 className="text-slate-800 font-medium text-sm truncate">Repuestos sin stock</h3>
                        </div>
                        {
                            dashboardData.outOfStock.length === 0 ? (
                                <p className="p-4 text-sm">Todo el catálogo tiene stock.</p>
                            ) : (
                                <ul className="divide-y divide-slate-100">
                                    {
                                        dashboardData.outOfStock.slice(0, 5).map((product) => (
                                            <li key={product.id} className="flex items-center gap-2 sm:gap-3 px-4 sm:px-5 py-2.5 sm:py-3">
                                                <img src={imageSrc(product.images?.[0])} alt="" className="w-9 h-9 rounded object-contain shrink-0" />
                                                <p className="text-sm text-slate-700 flex-1 min-w-0 line-clamp-1">{product.name}</p>
                                                <Link href={`/admin/products/${product.id}/edit`} className="text-xs text-slate-500 hover:text-slate-800 shrink-0">Editar</Link>
                                            </li>
                                        ))
                                    }
                                </ul>
                            )
                        }
                    </div>

                    {/* By category */}
                    <div className="border border-slate-200 rounded-lg overflow-hidden">
                        <div className="flex items-center gap-2 px-4 sm:px-5 py-3 sm:py-4 border-b border-slate-200">
                            <ShoppingBasketIcon size={16} className="text-slate-400 shrink-0" />
                            <h3 className="text-slate-800 font-medium text-sm truncate">Repuestos por categoría</h3>
                        </div>
                        <ul className="p-4 sm:p-5 flex flex-col gap-3">
                            {
                                dashboardData.byCategory.map((item) => (
                                    <li key={item.category} className="text-xs min-w-0">
                                        <div className="flex justify-between gap-2 mb-1">
                                            <span className="text-slate-600 truncate">{item.category}</span>
                                            <span className="text-slate-400 shrink-0">{item.count}</span>
                                        </div>
                                        <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                            <div className="h-full bg-green-500 rounded-full" style={{ width: `${(item.count / maxCategory) * 100}%` }} />
                                        </div>
                                    </li>
                                ))
                            }
                        </ul>
                    </div>
                </div>
            </div>

            {/* Area chart */}
            <div className="flex flex-col gap-3 min-w-0">
                <div className="flex flex-wrap items-center gap-2 self-start sm:self-end text-xs">
                    <CalendarRangeIcon size={16} className="text-slate-400 shrink-0" />
                    {
                        ranges.map((item) => (
                            <button
                                key={item.value}
                                onClick={() => setRange(item.value)}
                                className={`px-2.5 py-1.5 rounded-full border transition ${range === item.value ? 'bg-slate-700 text-white border-slate-700' : 'border-slate-300 text-slate-500 hover:border-slate-500'}`}
                            >
                                {item.label}
                            </button>
                        ))
                    }
                </div>
                <OrdersAreaChart allOrders={filteredOrders} />
            </div>
        </div>
    )
}
