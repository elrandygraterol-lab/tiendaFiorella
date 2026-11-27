'use client'
import StoreInfo from "@/components/admin/StoreInfo"
import Loading from "@/components/Loading"
import { fetchStores } from "@/lib/data/stores"
import { postJson } from "@/lib/apiClient"
import { useEffect, useState } from "react"
import toast from "react-hot-toast"

export default function AdminStores() {

    const [stores, setStores] = useState([])
    const [loading, setLoading] = useState(true)

    const fetchAllStores = async () => {
        try {
            setStores(await fetchStores())
        } catch (error) {
            toast.error(error?.message || "No se pudieron cargar las tiendas")
        } finally {
            setLoading(false)
        }
    }

    const handleToggleIsActive = async (store) => {
        try {
            await postJson('/api/admin/actions', { action: 'store.active', payload: { id: store.id, isActive: !store.isActive } })
            setStores(prev => prev.map(item => item.id === store.id ? { ...item, isActive: !item.isActive } : item))
            toast.success("Estado de la tienda actualizado")
        } catch (error) {
            toast.error(error?.message || "No se pudo actualizar la tienda")
        }
    }

    useEffect(() => {
        fetchAllStores()
    }, [])

    return !loading ? (
        <div className="text-slate-500 mb-28">
            <h1 className="text-2xl">Tiendas <span className="text-slate-800 font-medium">activas</span></h1>

            {stores.length ? (
                <div className="flex flex-col gap-4 mt-4">
                    {stores.map((store) => (
                        <div key={store.id} className="bg-white border border-slate-200 rounded-lg shadow-sm p-6 flex max-md:flex-col gap-4 md:items-end max-w-4xl" >
                            {/* Store Info */}
                            <StoreInfo store={store} />

                            {/* Actions */}
                            <div className="flex items-center gap-3 pt-2 flex-wrap">
                                <p>Activa</p>
                                <label className="relative inline-flex items-center cursor-pointer text-gray-900">
                                    <input type="checkbox" className="sr-only peer" onChange={() => handleToggleIsActive(store)} checked={store.isActive} />
                                    <div className="w-9 h-5 bg-slate-300 rounded-full peer peer-checked:bg-green-600 transition-colors duration-200"></div>
                                    <span className="dot absolute left-1 top-1 w-3 h-3 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-4"></span>
                                </label>
                            </div>
                        </div>
                    ))}

                </div>
            ) : (
                <div className="flex items-center justify-center h-80">
                    <h1 className="text-3xl text-slate-400 font-medium">No hay tiendas disponibles</h1>
                </div>
            )
            }
        </div>
    ) : <Loading />
}
