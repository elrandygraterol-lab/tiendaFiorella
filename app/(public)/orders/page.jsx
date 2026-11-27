'use client'
import PageTitle from "@/components/PageTitle"
import { useEffect, useState } from "react";
import OrderItem from "@/components/OrderItem";
export default function Orders() {

    const [orders, setOrders] = useState([]);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true
        fetch('/api/my-orders', { cache: 'no-store' })
            .then(async (response) => {
                const data = await response.json().catch(() => ({}))
                if (!response.ok) throw new Error(data.error || 'No se pudieron obtener tus pedidos')
                return data.orders || []
            })
            .then((list) => { if (active) setOrders(list) })
            .catch((err) => { if (active) { setOrders([]); setError(err.message) } })
        return () => { active = false }
    }, []);

    return (
        <div className="min-h-[70vh] mx-6">
            {orders.length > 0 ? (
                (
                    <div className="my-20 max-w-7xl mx-auto">
                        <PageTitle heading="Mis pedidos" text={`Mostrando un total de ${orders.length} pedidos`} linkText={'Ir al inicio'} />

                        <table className="w-full max-w-5xl text-slate-500 table-auto border-separate border-spacing-y-12 border-spacing-x-4">
                            <thead>
                                <tr className="max-sm:text-sm text-slate-600 max-md:hidden">
                                    <th className="text-left">Repuesto</th>
                                    <th className="text-center">Precio total</th>
                                    <th className="text-left">Dirección</th>
                                    <th className="text-left">Estado</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map((order) => (
                                    <OrderItem order={order} key={order.id} />
                                ))}
                            </tbody>
                        </table>
                    </div>
                )
            ) : (
                <div className="min-h-[80vh] mx-6 flex flex-col items-center justify-center gap-3 text-slate-400">
                    <h1 className="text-2xl sm:text-4xl font-semibold">No tienes pedidos</h1>
                    {error ? <p className="text-sm">{error}</p> : null}
                    <p className="text-sm">Solo se muestran los pedidos realizados desde este navegador.</p>
                </div>
            )}
        </div>
    )
}