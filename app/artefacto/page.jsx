import LoginForm from "./LoginForm"

export const metadata = {
    title: "FIOMEC. - Acceso del operador",
    description: "Acceso del operador al panel de FIOMEC.",
}

export default async function AdminLoginPage({ searchParams }) {
    const { next } = await searchParams

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 px-6 text-slate-500">
            <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
                <p className="text-3xl font-semibold text-slate-700">
                    <span className="text-green-600">FIO</span>MEC<span className="text-green-600 text-4xl leading-0">.</span>
                </p>
                <h1 className="mt-6 text-xl text-slate-800 font-medium">Acceso del operador</h1>
                <p className="mt-2 text-sm">Ingresa la contraseña del operador para continuar.</p>

                <LoginForm next={typeof next === "string" ? next : ""} />

                <a href="/" className="block mt-6 text-sm text-slate-400 hover:text-slate-700 underline">
                    Volver a la tienda
                </a>
            </div>
        </div>
    )
}
