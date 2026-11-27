'use client'

import { usePathname } from "next/navigation"
import { HomeIcon, LayoutListIcon, MailIcon, SettingsIcon, ShieldCheckIcon, ShoppingBasketIcon, StarIcon, StoreIcon, TicketPercentIcon } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { assets } from "@/assets/assets"

const AdminSidebar = () => {

    const pathname = usePathname()

    const sidebarLinks = [
        { name: 'Panel', href: '/admin', icon: HomeIcon },
        { name: 'Repuestos', href: '/admin/products', icon: ShoppingBasketIcon },
        { name: 'Pedidos', href: '/admin/orders', icon: LayoutListIcon },
        { name: 'Reseñas', href: '/admin/reviews', icon: StarIcon },
        { name: 'Tiendas', href: '/admin/stores', icon: StoreIcon },
        { name: 'Aprobar tienda', href: '/admin/approve', icon: ShieldCheckIcon },
        { name: 'Cupones', href: '/admin/coupons', icon: TicketPercentIcon },
        { name: 'Club FIOMEC', href: '/admin/newsletters', icon: MailIcon },
        { name: 'Configuración', href: '/admin/settings', icon: SettingsIcon },
    ]

    const isActive = (href) => href === '/admin' ? pathname === '/admin' : pathname.startsWith(href)

    return (
        <aside className="inline-flex h-full flex-col gap-4 border-r border-slate-200 sm:min-w-52 shrink-0">
            <div className="flex flex-col gap-2 justify-center items-center pt-5 max-sm:hidden">
                <Image className="w-12 h-12 rounded-full object-cover" src={assets.product_img11} alt="" width={80} height={80} />
                <p className="text-sm text-slate-700">Hola, FIOMEC</p>
            </div>

            <div className="max-sm:mt-4 w-full">
                {
                    sidebarLinks.map((link, index) => (
                        <Link key={index} href={link.href} className={`relative flex items-center gap-2 text-sm text-slate-500 hover:bg-slate-50 px-2 py-2 sm:px-3 transition ${isActive(link.href) && 'bg-slate-100 sm:text-slate-600'}`}>
                            <link.icon size={18} className="shrink-0 sm:ml-2" />
                            <p className="hidden sm:block truncate">{link.name}</p>
                            {isActive(link.href) && <span className="absolute bg-green-500 right-0 top-1.5 bottom-1.5 w-1 sm:w-1.5 rounded-l"></span>}
                        </Link>
                    ))
                }
            </div>
        </aside>
    )
}

export default AdminSidebar
