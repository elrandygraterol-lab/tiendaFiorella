'use client'
import Loading from "@/components/Loading"
import { fetchProducts } from "@/lib/data/products"
import { postJson } from "@/lib/apiClient"
import { setProduct } from "@/lib/features/product/productSlice"
import { ChevronLeftIcon, ChevronRightIcon, PlusIcon, SearchIcon, SquarePenIcon, Trash2Icon } from "lucide-react"
import Link from "next/link"
import { useEffect, useMemo, useState } from "react"
import { toast } from "react-hot-toast"
import { useDispatch, useSelector } from "react-redux"
import { convertUsdToBs, formatBs, formatUsd, rateLabel } from "@/lib/money"

const PAGE_SIZE = 8

const sortOptions = [
    { label: 'Más recientes', value: 'recent' },
    { label: 'Nombre (A-Z)', value: 'name' },
    { label: 'Precio (menor a mayor)', value: 'price-asc' },
    { label: 'Precio (mayor a menor)', value: 'price-desc' },
]

export default function AdminProducts() {

    const dispatch = useDispatch()
    const rates = useSelector(state => state.exchange)

    const [loading, setLoading] = useState(true)
    const [products, setProducts] = useState([])
    const [search, setSearch] = useState('')
    const [category, setCategory] = useState('all')
    const [storeId, setStoreId] = useState('all')
    const [stock, setStock] = useState('all')
    const [sort, setSort] = useState('recent')
    const [page, setPage] = useState(1)

    const imageSrc = (product) => {
        const image = product.images?.[0]
        if (!image) return null
        return typeof image === "string" ? image : image.src
    }

    const categories = useMemo(() => {
        const set = new Set(products.map((product) => product.category).filter(Boolean))
        return [...set].sort((a, b) => a.localeCompare(b))
    }, [products])

    const stores = useMemo(() => {
        const map = new Map()
        products.forEach((product) => {
            const id = product.store?.id ?? product.storeId
            const name = product.store?.name
            if (id && name && !map.has(id)) map.set(id, name)
        })
        return [...map.entries()].map(([id, name]) => ({ id, name }))
    }, [products])

    const filtered = useMemo(() => {
        const query = search.trim().toLowerCase()
        const list = products.filter((product) => {
            if (query && ![product.name, product.brand, product.model, product.reference]
                .some((value) => value?.toLowerCase().includes(query))) return false
            if (category !== 'all' && product.category !== category) return false
            if (storeId !== 'all' && (product.store?.id ?? product.storeId) !== storeId) return false
            if (stock === 'in' && !product.inStock) return false
            if (stock === 'out' && product.inStock) return false
            return true
        })
        return [...list].sort((a, b) => {
            if (sort === 'name') return (a.name || '').localeCompare(b.name || '')
            if (sort === 'price-asc') return Number(a.price) - Number(b.price)
            if (sort === 'price-desc') return Number(b.price) - Number(a.price)
            return new Date(b.createdAt) - new Date(a.createdAt)
        })
    }, [products, search, category, storeId, stock, sort])

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
    const currentPage = Math.min(page, totalPages)
    const paginated = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

    const hasFilters = search || category !== 'all' || storeId !== 'all' || stock !== 'all'

    const clearFilters = () => {
        setSearch('')
        setCategory('all')
        setStoreId('all')
        setStock('all')
    }

    const fetchAllProducts = async () => {
        try {
            const list = await fetchProducts()
            setProducts(list)
            dispatch(setProduct(list))
        } catch (error) {
            toast.error(error?.message || "No se pudieron cargar los repuestos")
        } finally {
            setLoading(false)
        }
    }

    const updateStock = async (product, value) => {
        const stock = Math.max(0, Math.floor(Number(value) || 0))
        const nextList = products.map(item => item.id === product.id ? { ...item, stock, inStock: stock > 0 } : item)
        setProducts(nextList)
        dispatch(setProduct(nextList))
        try {
            await postJson('/api/admin/actions', { action: 'product.stock', payload: { id: product.id, stock } })
        } catch (error) {
            toast.error(error?.message || "No se pudo actualizar el stock")
            fetchAllProducts()
        }
    }

    const removeProduct = async (product) => {
        if (!confirm(`¿Eliminar "${product.name}"?`)) return
        const toastId = toast.loading("Eliminando repuesto...")
        try {
            await postJson('/api/admin/actions', { action: 'product.delete', payload: { id: product.id } })
            const nextList = products.filter(item => item.id !== product.id)
            setProducts(nextList)
            dispatch(setProduct(nextList))
            toast.success("Repuesto eliminado", { id: toastId })
        } catch (error) {
            toast.error(error?.message || "No se pudo eliminar el repuesto", { id: toastId })
        }
    }

    useEffect(() => {
        fetchAllProducts()
    }, [])

    useEffect(() => {
        setPage(1)
    }, [search, category, storeId, stock, sort])

    if (loading) return <Loading />

    return (
        <div className="text-slate-500 mb-28">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl">Gestionar <span className="text-slate-800 font-medium">repuestos</span></h1>
                <Link href="/admin/products/new" className="flex items-center gap-2 bg-slate-800 text-white px-5 py-2 hover:bg-slate-900 rounded transition">
                    <PlusIcon size={18} /> Añadir repuesto
                </Link>
            </div>

            {products.length > 0 && (
                <div className="flex flex-wrap items-center gap-3 mt-5">
                    <div className="flex items-center gap-2 bg-slate-100 px-4 py-2.5 rounded-full text-sm flex-1 min-w-56 max-w-md">
                        <SearchIcon size={16} className="text-slate-500" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Buscar por nombre, marca o modelo..."
                            className="w-full bg-transparent outline-none placeholder-slate-500"
                        />
                    </div>

                    <select value={category} onChange={(e) => setCategory(e.target.value)} className="text-sm bg-slate-100 px-4 py-2.5 rounded-full outline-none cursor-pointer">
                        <option value="all">Todas las categorías</option>
                        {categories.map((item) => <option key={item} value={item}>{item}</option>)}
                    </select>

                    <select value={storeId} onChange={(e) => setStoreId(e.target.value)} className="text-sm bg-slate-100 px-4 py-2.5 rounded-full outline-none cursor-pointer">
                        <option value="all">Todas las tiendas</option>
                        {stores.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                    </select>

                    <select value={stock} onChange={(e) => setStock(e.target.value)} className="text-sm bg-slate-100 px-4 py-2.5 rounded-full outline-none cursor-pointer">
                        <option value="all">Todo el stock</option>
                        <option value="in">Con stock</option>
                        <option value="out">Sin stock</option>
                    </select>

                    <select value={sort} onChange={(e) => setSort(e.target.value)} className="text-sm bg-slate-100 px-4 py-2.5 rounded-full outline-none cursor-pointer">
                        {sortOptions.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                    </select>

                    {hasFilters && (
                        <button onClick={clearFilters} className="text-sm text-slate-500 hover:text-slate-800 underline">
                            Limpiar
                        </button>
                    )}
                </div>
            )}

            {products.length === 0 ? (
                <p className="mt-6">No hay repuestos registrados</p>
            ) : filtered.length === 0 ? (
                <p className="mt-6">No se encontraron repuestos con esos filtros.</p>
            ) : (
                <>
                    <div className="overflow-x-auto mt-5 rounded ring ring-slate-200">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-gray-700 uppercase tracking-wider">
                                <tr>
                                    <th className="px-4 py-3">Nombre</th>
                                    <th className="px-4 py-3 hidden lg:table-cell">Marca</th>
                                    <th className="px-4 py-3 hidden lg:table-cell">Tienda</th>
                                    <th className="px-4 py-3 hidden md:table-cell">Categoría</th>
                                    <th className="px-4 py-3 hidden md:table-cell">Precio real</th>
                                    <th className="px-4 py-3">Precio</th>
                                    <th className="px-4 py-3 hidden md:table-cell">Tasa</th>
                                    <th className="px-4 py-3">Stock</th>
                                    <th className="px-4 py-3 text-center">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="text-slate-700">
                                {paginated.map((product) => (
                                    <tr key={product.id} className="border-t border-gray-200 hover:bg-gray-50">
                                        <td className="px-4 py-3">
                                            <div className="flex gap-2 items-center">
                                                {imageSrc(product) && <img src={imageSrc(product)} className='w-10 h-10 object-contain shadow rounded' alt={product.name} />}
                                                <span className="max-w-40 truncate">{product.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 hidden lg:table-cell">
                                            <p>{product.brand || "—"}</p>
                                            {product.model && <p className="text-xs text-slate-400">{product.model}</p>}
                                        </td>
                                        <td className="px-4 py-3 hidden lg:table-cell">{product.store?.name || "—"}</td>
                                        <td className="px-4 py-3 hidden md:table-cell">{product.category}</td>
                                        <td className="px-4 py-3 hidden md:table-cell">
                                            <p>{formatUsd(product.mrp)}</p>
                                            <p className="text-xs text-slate-400">{formatBs(convertUsdToBs(product.mrp, rates, product.rateType))}</p>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p>{formatUsd(product.price)}</p>
                                            <p className="text-xs text-slate-400">{formatBs(convertUsdToBs(product.price, rates, product.rateType))}</p>
                                        </td>
                                        <td className="px-4 py-3 hidden md:table-cell">{rateLabel(product.rateType)}</td>
                                        <td className="px-4 py-3">
                                            <input
                                                type="number"
                                                min="0"
                                                step="1"
                                                value={product.stock ?? 0}
                                                onChange={(event) => updateStock(product, event.target.value)}
                                                className="w-20 p-1 px-2 border border-slate-200 rounded text-sm"
                                                aria-label={`Stock de ${product.name}`}
                                            />
                                            {!product.inStock && <p className="text-xs text-red-500 mt-1">Sin stock</p>}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-center gap-3">
                                                <Link href={`/admin/products/${product.id}/edit`} className="text-slate-500 hover:text-green-600 transition" title="Editar">
                                                    <SquarePenIcon size={18} />
                                                </Link>
                                                <button onClick={() => removeProduct(product)} className="text-slate-500 hover:text-red-600 transition" title="Eliminar">
                                                    <Trash2Icon size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 mt-4 text-sm">
                        <p className="text-slate-400">
                            Mostrando {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} de {filtered.length}
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setPage(currentPage - 1)}
                                disabled={currentPage === 1}
                                className="flex items-center gap-1 border border-slate-300 px-3 py-1.5 rounded-full disabled:opacity-40 disabled:cursor-not-allowed hover:border-slate-500 transition"
                            >
                                <ChevronLeftIcon size={16} /> Anterior
                            </button>
                            <span className="text-slate-500 px-2">{currentPage} / {totalPages}</span>
                            <button
                                onClick={() => setPage(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                className="flex items-center gap-1 border border-slate-300 px-3 py-1.5 rounded-full disabled:opacity-40 disabled:cursor-not-allowed hover:border-slate-500 transition"
                            >
                                Siguiente <ChevronRightIcon size={16} />
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}
