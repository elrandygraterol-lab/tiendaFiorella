import { NextResponse } from 'next/server'
import { ADMIN_COOKIE, createAdminToken } from '@/lib/adminAuth'
import { addNewsletter, isValidNewsletterEmail, normalizeNewsletterEmail, readNewsletters } from '@/lib/newsletterStore'

export const dynamic = 'force-dynamic'

export async function POST(request) {
  try {
    const payload = await request.json().catch(() => null)
    const email = normalizeNewsletterEmail(payload?.email)

    if (!isValidNewsletterEmail(email)) {
      return NextResponse.json(
        { error: 'Correo electrónico inválido' },
        { status: 400 }
      )
    }

    const result = await addNewsletter(email)

    return NextResponse.json(
      {
        success: true,
        message: result.created
          ? 'Tu correo ha sido registrado exitosamente'
          : 'Este correo ya estaba registrado',
        duplicate: !result.created,
      },
      { status: result.created ? 201 : 200 }
    )
  } catch (error) {
    console.error('Error registering newsletter:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}

export async function GET(request) {
  const expectedToken = createAdminToken()
  const token = request.cookies.get(ADMIN_COOKIE)?.value

  if (!expectedToken || token !== expectedToken) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  return NextResponse.json(
    { newsletters: await readNewsletters() },
    { headers: { 'Cache-Control': 'no-store' } }
  )
}
