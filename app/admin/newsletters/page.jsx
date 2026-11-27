'use client'

import { useCallback, useEffect, useState } from 'react'
import NewslettersTable from '../components/NewslettersTable'

export default function AdminNewslettersPage() {
  const [newsletters, setNewsletters] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadNewsletters = useCallback(async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/newsletter', { cache: 'no-store' })
      if (!response.ok) throw new Error('No autorizado')
      const data = await response.json()
      setNewsletters(data.newsletters || [])
      setError('')
    } catch {
      setError('No se pudo cargar la lista de suscriptores.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadNewsletters()
  }, [loadNewsletters])

  return (
    <div className='w-full min-w-0'>
      <div className='mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
        <div className='min-w-0'>
          <h1 className='text-xl font-bold text-slate-800 sm:text-2xl'>
            Suscriptores del club FIOMEC
          </h1>
          <p className='mt-1 text-sm text-slate-500'>
            Lista de correos electrónicos registrados
          </p>
        </div>
        <button
          type='button'
          onClick={loadNewsletters}
          disabled={loading}
          className='w-full shrink-0 rounded border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 disabled:opacity-60 sm:w-auto'
        >
          {loading ? 'Cargando...' : 'Actualizar'}
        </button>
      </div>

      {error && (
        <p className='mb-4 break-words text-sm text-red-600'>{error}</p>
      )}

      {loading ? (
        <p className='text-sm text-slate-500'>Cargando suscriptores...</p>
      ) : (
        <NewslettersTable newsletters={newsletters} />
      )}
    </div>
  )
}
