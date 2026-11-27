'use client'
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, SearchIcon } from "lucide-react"
import { useMemo, useState } from "react"
import { useSelector } from "react-redux"
import MobileProductCarousel from "./MobileProductCarousel"
import ProductCard from "./ProductCard"
import Title from "./Title"

const PAGE_SIZE = 8

const ProductCatalog = () => {

    const products = useSelector(state => state.product.list)
    const [search, setSearch] = useState('')
    const [category, setCategory] = useState('all')
    const [page, setPage] = useState(1)

    const categories = useMemo(() => {
        const names = new Set(products.map(product => product.category).filter(Boolean))
        return [...names].sort((a, b) => a.localeCompare(b))
    }, [products])

    const filteredProducts = useMemo(() => {
        const query = search.trim().toLowerCase()
        return products.filter(product => {
            if (query && ![product.name, product.brand, product.model, product.reference]
                .some(value => value?.toLowerCase().includes(query))) return false
            if (category !== 'all' && product.category !== category) return false
            return true
        })
    }, [products, search, category])

    const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE))
    const currentPage = Math.min(page, totalPages)
    const paginatedProducts = filteredProducts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
    const hasFilters = Boolean(search.trim()) || category !== 'all'

    const changeSearch = (value) => {
        setSearch(value)
        setPage(1)
    }

    const changeCategory = (value) => {
        setCategory(value)
        setPage(1)
    }

    const clearFilters = () => {
        setSearch('')
        setCategory('all')
        setPage(1)
    }

    return (
        <div className='px-4 sm:px-6 my-16 sm:my-30 max-w-6xl mx-auto'>
            <Title visibleButton={false} title='Todos los repuestos' description='Busca por nombre o filtra por categoría para encontrar el repuesto que necesitas.' />
            <div className='mt-10 flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:justify-center sm:gap-3'>
                <div className='flex items-center gap-2 bg-slate-100 px-4 py-2.5 rounded-full text-sm w-full sm:w-80 lg:w-96'>
                    <SearchIcon size={16} className='text-slate-500 shrink-0' />
                    <input
                        type='search'
                        aria-label='Buscar repuestos'
                        value={search}
                        onChange={event => changeSearch(event.target.value)}
                        placeholder='Buscar repuesto por nombre, marca o modelo...'
                        className='w-full bg-transparent outline-none placeholder-slate-500'
                    />
                </div>
                <div className='relative w-full sm:w-56'>
                    <select
                        aria-label='Filtrar por categoría'
                        value={category}
                        onChange={event => changeCategory(event.target.value)}
                        className='w-full appearance-none bg-slate-100 px-4 py-2.5 pr-10 rounded-full text-sm text-slate-500 outline-none cursor-pointer hover:bg-slate-200'
                    >
                        <option value='all'>Todas las categorías</option>
                        {categories.map(item => <option key={item} value={item}>{item}</option>)}
                    </select>
                    <ChevronDownIcon size={16} className='absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none' />
                </div>
                {hasFilters && (
                    <button type='button' onClick={clearFilters} className='text-sm text-slate-500 hover:text-slate-800 underline shrink-0'>Limpiar</button>
                )}
            </div>
            {filteredProducts.length > 0 ? (
                <>
                    <MobileProductCarousel products={filteredProducts} />
                    <div className='mt-10 hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 justify-items-center'>
                        {paginatedProducts.map(product => <ProductCard key={product.id} product={product} landing />)}
                    </div>
                </>
            ) : (
                <p className='text-center text-slate-500 mt-12'>No se encontraron repuestos con esos filtros.</p>
            )}
            {filteredProducts.length > 0 && (
                <div className='mt-10 hidden flex-col items-center gap-2 text-sm sm:flex'>
                    <div className='flex items-center justify-center gap-2'>
                        <button type='button' onClick={() => setPage(currentPage - 1)} disabled={currentPage === 1} className='flex items-center gap-1 border border-slate-300 px-3 py-1.5 rounded-full disabled:opacity-40 disabled:cursor-not-allowed hover:border-slate-500 transition'>
                            <ChevronLeftIcon size={16} /> Anterior
                        </button>
                        <span className='text-slate-500 px-2'>{currentPage} / {totalPages}</span>
                        <button type='button' onClick={() => setPage(currentPage + 1)} disabled={currentPage === totalPages} className='flex items-center gap-1 border border-slate-300 px-3 py-1.5 rounded-full disabled:opacity-40 disabled:cursor-not-allowed hover:border-slate-500 transition'>
                            Siguiente <ChevronRightIcon size={16} />
                        </button>
                    </div>
                    <p className='text-slate-400 text-center'>
                        Mostrando {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filteredProducts.length)} de {filteredProducts.length}
                    </p>
                </div>
            )}
        </div>
    )
}

export default ProductCatalog
