'use client'
import Loading from "@/components/Loading"
import ProductForm from "@/components/admin/ProductForm"
import { fetchProduct } from "@/lib/data/products"
import { postJson } from "@/lib/apiClient"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { useEffect, useState } from "react"

export default function AdminEditProduct() {

    const { id } = useParams()
    const router = useRouter()

    const [product, setProduct] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    const loadProduct = async () => {
        try {
            setProduct(await fetchProduct(id))
        } catch (loadError) {
            setError(loadError?.message || "No se pudo cargar el repuesto. Intenta de nuevo.")
        } finally {
            setLoading(false)
        }
    }

    const handleUpdate = async (payload) => {
        await postJson('/api/admin/actions', { action: 'product.update', payload: { id, changes: payload } })
        router.push('/admin/products')
    }

    useEffect(() => {
        loadProduct()
    }, [id])

    if (loading) return <Loading />
    if (error) return (
        <div className="text-slate-500">
            <h1 className="text-2xl text-slate-800 font-medium">No se pudo cargar el repuesto</h1>
            <p className="mt-2 text-sm">{error}</p>
            <div className="flex gap-4 mt-6 text-sm">
                <button onClick={() => { setError(""); setLoading(true); loadProduct() }} className="bg-slate-800 text-white px-5 py-2 hover:bg-slate-900 rounded transition">
                    Reintentar
                </button>
                <Link href="/admin/products" className="px-5 py-2 border border-slate-300 rounded hover:border-slate-500 transition">
                    Volver a repuestos
                </Link>
            </div>
        </div>
    )
    if (!product) return <p className="text-slate-500">Repuesto no encontrado</p>

    return (
        <>
            <h1 className="text-2xl text-slate-500">Editar <span className="text-slate-800 font-medium">repuesto</span></h1>
            <ProductForm initialData={product} onSubmit={handleUpdate} submitLabel="Guardar cambios" successMessage="Repuesto actualizado" />
        </>
    )
}
