'use client'
import Link from "next/link"
import { logoutAction } from "@/app/artefacto/actions"

const AdminNavbar = () => {


    return (
        <header className="flex items-center justify-between gap-2 px-4 sm:px-6 py-2 border-b border-slate-200 transition-all">
            <Link href="/" className="relative text-2xl sm:text-3xl font-semibold text-slate-700 shrink-0">
                <span className="text-green-600">FIO</span>MEC<span className="text-green-600 text-3xl sm:text-4xl leading-0">.</span>
                <span className="absolute text-[10px] sm:text-xs font-semibold -top-1 -right-6 sm:-right-8 px-2 py-0.5 rounded-full text-white bg-green-500">
                    Admin
                </span>
            </Link>
            <div className="flex items-center gap-2 sm:gap-4 min-w-0">
                <p className="hidden sm:block text-sm text-slate-500 truncate">Hola, operador</p>
                <form action={logoutAction} className="shrink-0">
                    <button className="text-xs px-2.5 py-1.5 rounded-full border border-slate-200 text-slate-500 hover:text-slate-700 hover:bg-slate-50 transition">
                        Salir
                    </button>
                </form>
            </div>
        </header>
    )
}

export default AdminNavbar
