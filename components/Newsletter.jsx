'use client'

import { useActionState } from 'react'

const initialState = { success: false, error: '', message: '' }

async function subscribeAction(_prevState, formData) {
  const email = formData.get('email')

  try {
    const response = await fetch('/api/newsletter', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    })
    const data = await response.json()

    if (!response.ok) {
      return {
        success: false,
        error: data.error || 'Inténtalo de nuevo',
        message: '',
      }
    }

    return {
      success: true,
      error: '',
      message: data.message || 'Tu correo ha sido registrado',
    }
  } catch {
    return {
      success: false,
      error: 'No se pudo conectar. Inténtalo de nuevo.',
      message: '',
    }
  }
}

const Newsletter = () => {
  const [state, formAction, pending] = useActionState(subscribeAction, initialState)

  return (
    <div className='flex flex-col items-center mx-4 my-36'>
      <h2 className='text-2xl font-bold text-slate-800 mb-2'>
        Únete al club FIOMEC
      </h2>
      <p className='text-slate-500 text-sm mb-8'>
        Recibe ofertas en repuestos, guías de mantenimiento y novedades para tu moto cada semana.
      </p>

      <form className='flex bg-slate-100 text-sm p-1 rounded-full w-full max-w-xl my-10 border-2 border-white ring ring-slate-200' action={formAction}>
        <input
          className='flex-1 pl-5 outline-none'
          type='email'
          name='email'
          placeholder='Ingresa tu correo electrónico'
          required
          disabled={pending}
        />
        <button
          className='font-medium bg-green-500 text-white px-7 py-3 rounded-full hover:scale-103 active:scale-95 transition disabled:opacity-60'
          type='submit'
          disabled={pending}
        >
          {pending ? 'Enviando...' : 'Recibir ofertas'}
        </button>
      </form>

      {state.success && (
        <div className='bg-green-100 text-green-800 p-4 rounded my-6 text-center'>
          <p className='font-medium'>¡Gracias! {state.message}</p>
        </div>
      )}

      {state.error && (
        <div className='bg-red-100 text-red-800 p-4 rounded my-6 text-center'>
          <p className='font-medium'>Error: {state.error}</p>
        </div>
      )}
    </div>
  )
}

export default Newsletter
