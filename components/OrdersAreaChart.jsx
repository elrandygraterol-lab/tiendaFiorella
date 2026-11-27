'use client'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function OrdersAreaChart({ allOrders = [] }) {

    // Group orders by date
    const ordersPerDay = allOrders.reduce((acc, order) => {
        const date = new Date(order.createdAt).toISOString().split('T')[0] // format: YYYY-MM-DD
        acc[date] = (acc[date] || 0) + 1
        return acc
    }, {})

    // Convert to array for Recharts, sorted by date
    const chartData = Object.entries(ordersPerDay)
        .map(([date, count]) => ({ date, orders: count }))
        .sort((a, b) => a.date.localeCompare(b.date))

    return (
        <div className="w-full min-w-0 text-xs">
            <h3 className="text-base sm:text-lg font-medium text-slate-800 mb-3 text-right"> <span className='text-slate-500'>Pedidos /</span> Día</h3>
            <div className="w-full h-[240px] sm:h-[300px]">
                {
                    chartData.length === 0 ? (
                        <div className="h-full flex items-center justify-center border border-dashed border-slate-200 rounded-lg text-slate-400 text-center px-4">
                            No hay pedidos en el rango seleccionado.
                        </div>
                    ) : (
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="date" tick={{ fontSize: 10 }} minTickGap={16} />
                                <YAxis width={32} allowDecimals={false} tick={{ fontSize: 10 }} label={{ value: 'Pedidos', angle: -90, position: 'insideLeft' }} />
                                <Tooltip />
                                <Area type="monotone" dataKey="orders" stroke="#070707" fill="#d53a02" strokeWidth={2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    )
                }
            </div>
        </div>
    )
}
