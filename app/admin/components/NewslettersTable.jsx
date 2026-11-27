const formatDate = (createdAt) => {
  if (!createdAt) return 'N/A'
  return new Date(createdAt).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const NewslettersTable = ({ newsletters }) => {
  if (newsletters.length === 0) {
    return (
      <div className='w-full min-w-0 rounded-lg border border-slate-200 bg-white px-4 py-10 text-center text-sm text-slate-500'>
        No hay suscriptores aún
      </div>
    )
  }

  return (
    <div className='w-full min-w-0'>
      <div className='hidden overflow-x-auto rounded-lg border border-slate-200 bg-white sm:block'>
        <table className='w-full text-left text-sm text-slate-600'>
          <thead className='bg-slate-50 text-xs uppercase tracking-wide text-slate-700'>
            <tr>
              <th className='px-4 py-3 font-semibold'>Correo electrónico</th>
              <th className='whitespace-nowrap px-4 py-3 text-right font-semibold'>
                Fecha de registro
              </th>
            </tr>
          </thead>
          <tbody className='divide-y divide-slate-200'>
            {newsletters.map((newsletter) => (
              <tr key={newsletter.id} className='hover:bg-slate-50'>
                <td className='break-all px-4 py-3 font-medium text-slate-800'>
                  {newsletter.email}
                </td>
                <td className='whitespace-nowrap px-4 py-3 text-right text-slate-500'>
                  {formatDate(newsletter.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className='space-y-3 sm:hidden'>
        {newsletters.map((newsletter) => (
          <div
            key={newsletter.id}
            className='rounded-lg border border-slate-200 bg-white p-4 shadow-sm'
          >
            <p className='break-all text-sm font-medium text-slate-800'>
              {newsletter.email}
            </p>
            <p className='mt-2 text-xs text-slate-500'>
              Registrado el {formatDate(newsletter.createdAt)}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default NewslettersTable
