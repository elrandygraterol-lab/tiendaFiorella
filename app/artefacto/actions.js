"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { ADMIN_COOKIE, createAdminToken, verifyAdminPassword } from "@/lib/adminAuth"

export async function loginAction(prevState, formData) {
    if (!process.env.ADMIN_PASSWORD) {
        return { error: "El panel no está configurado: define la contraseña del operador en ADMIN_PASSWORD." }
    }

    const password = String(formData.get("password") ?? "")

    if (!verifyAdminPassword(password)) {
        return { error: "Contraseña incorrecta." }
    }

    const cookieStore = await cookies()
    cookieStore.set(ADMIN_COOKIE, createAdminToken(), {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 8,
    })

    const next = String(formData.get("next") ?? "")
    redirect(next.startsWith("/admin") ? next : "/admin")
}

export async function logoutAction() {
    const cookieStore = await cookies()
    cookieStore.delete(ADMIN_COOKIE)
    redirect("/artefacto")
}
