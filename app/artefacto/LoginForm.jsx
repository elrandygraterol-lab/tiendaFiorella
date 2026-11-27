"use client"

import { useActionState } from "react"
import { loginAction } from "./actions"

export default function LoginForm({ next }) {
    const [state, formAction, pending] = useActionState(loginAction, { error: "" })

    return (
        <form action={formAction} className="mt-6">
            <input type="hidden" name="next" value={next} />

            <label className="flex flex-col gap-2 text-sm">
                Contraseña
                <input
                    type="password"
                    name="password"
                    autoFocus
                    required
                    placeholder="Contraseña del operador"
                    className="w-full p-2 px-4 outline-none border border-slate-200 rounded"
                />
            </label>

            {state?.error && <p className="mt-3 text-sm text-red-600">{state.error}</p>}

            <button
                disabled={pending}
                className="w-full bg-slate-800 text-white px-6 mt-6 py-2 hover:bg-slate-900 rounded transition disabled:opacity-60"
            >
                {pending ? "Entrando..." : "Entrar al panel"}
            </button>
        </form>
    )
}
