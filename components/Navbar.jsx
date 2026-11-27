'use client'
import { Search, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSelector } from "react-redux";

const Navbar = () => {

    const router = useRouter();

    const [search, setSearch] = useState('')
    const cartCount = useSelector(state => state.cart.total)

    const handleSearch = (e) => {
        e.preventDefault()
        router.push(`/shop?search=${search}`)
    }

    return (
        <nav className="relative bg-white">
            <div className="mx-4 sm:mx-6">
                <div className="flex items-center justify-between max-w-7xl mx-auto py-3 transition-all">

                    <Link href="/" className="relative text-2xl sm:text-4xl font-semibold text-slate-700 shrink-0">
                        <span className="text-green-600">FIO</span>MEC<span className="text-green-600 text-3xl sm:text-5xl leading-0">.</span>
                        <span className="absolute text-[10px] sm:text-xs font-semibold -top-1 -right-5 sm:-right-8 px-2 sm:px-3 p-0.5 rounded-full text-white bg-green-500">
                            plus
                        </span>
                    </Link>

                    <div className="flex items-center gap-3 sm:gap-6 lg:gap-8">
                        {/* Desktop Menu */}
                        <div className="hidden sm:flex items-center gap-4 lg:gap-8 text-slate-600">
                            <Link href="/">Inicio</Link>
                            <Link href="/shop">Repuestos</Link>
                            <Link href="/shop">Ofertas</Link>
                            <Link href="/#contacto">Contacto</Link>

                            <form onSubmit={handleSearch} className="hidden xl:flex items-center w-xs text-sm gap-2 bg-slate-100 px-4 py-3 rounded-full">
                                <Search size={18} className="text-slate-600" />
                                <input className="w-full bg-transparent outline-none placeholder-slate-600" type="text" placeholder="Buscar repuestos o referencias" value={search} onChange={(e) => setSearch(e.target.value)} required />
                            </form>
                        </div>

                        <Link href="/cart" aria-label="Ir al carrito" className="relative flex items-center gap-1.5 text-slate-600 hover:text-slate-900 transition shrink-0">
                            <ShoppingCart size={20} />
                            <span className="hidden sm:inline">Carrito</span>
                            <span className="absolute -top-2 -right-2 flex items-center justify-center text-[9px] text-white bg-slate-600 size-4 rounded-full">{cartCount}</span>
                        </Link>
                    </div>
                </div>
            </div>
            <hr className="border-gray-300" />
        </nav>
    )
}

export default Navbar