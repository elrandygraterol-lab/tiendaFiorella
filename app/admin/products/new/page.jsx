'use client'
import ProductForm from "@/components/admin/ProductForm"
import { postJson } from "@/lib/apiClient"
import { useRouter } from "next/navigation"

export default function AdminNewProduct() {

    const router = useRouter()

    const handleCreate = async (payload) => {
        await postJson('/api/admin/actions', { action: 'product.create', payload })
        router.push('/admin/products')
    }

    return (
        <>
            <h1 className="text-2xl text-slate-500">Añadir nuevos <span className="text-slate-800 font-medium">repuestos</span></h1>
            <ProductForm onSubmit={handleCreate} submitLabel="Añadir repuesto" successMessage="Repuesto añadido" />
        </>
    )
}
