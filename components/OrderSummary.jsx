'use client'
import { clearCart } from '@/lib/features/cart/cartSlice'
import { formatBs, formatUsd, rateLabel } from '@/lib/money'
import { buildOrderMessage } from '@/lib/whatsappOrder'
import { PlusIcon, SquarePenIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'react-hot-toast'
import { useDispatch, useSelector } from 'react-redux'
import AddressModal from './AddressModal'

const OrderSummary = ({ totalPrice, items, totals, rates }) => {

    const router = useRouter()
    const dispatch = useDispatch()
    const addressList = useSelector(state => state.address.list)

    const [selectedAddress, setSelectedAddress] = useState(null)
    const [showAddressModal, setShowAddressModal] = useState(false)
    const [contactMethod, setContactMethod] = useState(null)
    const [contactValue, setContactValue] = useState('')
    const [showContactError, setShowContactError] = useState(false)

    const totalUsd = Number(totals?.subtotalUsd ?? totalPrice ?? 0)
    const totalBs = totals?.subtotalBs == null ? null : Number(totals.subtotalBs)

    const onContactChange = (e) => {
        const value = e.target.value
        setContactValue(value)
        if (/@/.test(value)) setContactMethod('email')
        else setContactMethod('phone')
        setShowContactError(false)
    }

    const validateAtLeastOneContact = () => {
        const hasEmail = /[^\s@]+@[^\s@]+/.test(contactValue)
        const hasPhone = /^[\d\s+-]+$/.test(contactValue) && contactValue.trim().length >= 6
        const ok = hasEmail || hasPhone
        if (!ok) setShowContactError(true)
        return ok
    }

    const handlePlaceOrder = async (e) => {
        e.preventDefault()

        if (!validateAtLeastOneContact()) {
            throw new Error('Ingresa tu correo electrónico o tu número de WhatsApp para que el pedido llegue al admin.')
        }

        if (!items?.length) {
            throw new Error('El carrito está vacío')
        }

        const contactName = selectedAddress?.name
            || (contactMethod === 'email' ? contactValue.split('@')[0] : contactValue)
            || 'Cliente'
        const contact = {
            name: contactName,
            email: contactMethod === 'email' ? contactValue : selectedAddress?.email || '',
            phone: contactMethod === 'phone' ? contactValue : selectedAddress?.phone || '',
        }

        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
                items,
                address: selectedAddress,
                contact,
                total: totalUsd,
                totalUsd,
                totalBs,
                exchangeRate: totals?.exchangeRate,
                rateType: totals?.rateType || 'paralelo',
                rates,
            }),
        })
        const result = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(result.error || 'No se pudo realizar el pedido')
        const order = result

        dispatch(clearCart())

        try {
            const response = await fetch('/api/settings')
            const settings = await response.json()
            const message = buildOrderMessage(order, { adminUrl: `${window.location.origin}/admin/orders?order=${encodeURIComponent(order.id)}` })
            const url = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(message)}`
            window.open(url, '_blank', 'noopener,noreferrer')
        } catch {
            toast.error('Pedido creado, pero no se pudo abrir WhatsApp')
        }

        router.push('/orders')
    }

    return (
        <div className='w-full max-w-lg lg:max-w-[340px] bg-slate-50/30 border border-slate-200 text-slate-500 text-sm rounded-xl p-7'>
            <h2 className='text-xl font-medium text-slate-600'>Resumen del pedido</h2>
            <div className='my-4 py-4 border-y border-slate-200 text-slate-400'>
                <p>Dirección</p>
                {
                    selectedAddress ? (
                        <div className='flex gap-2 items-center'>
                            <p>{selectedAddress.name}, {selectedAddress.city}, {selectedAddress.state}, {selectedAddress.zip}</p>
                            <SquarePenIcon onClick={() => setSelectedAddress(null)} className='cursor-pointer' size={18} />
                        </div>
                    ) : (
                        <div>
                            {
                                addressList.length > 0 && (
                                    <select className='border border-slate-400 p-2 w-full my-3 outline-none rounded' onChange={(e) => setSelectedAddress(addressList[e.target.value])} >
                                        <option value="">Seleccionar dirección</option>
                                        {
                                            addressList.map((address, index) => (
                                                <option key={index} value={index}>{address.name}, {address.city}, {address.state}, {address.zip}</option>
                                            ))
                                        }
                                    </select>
                                )
                            }
                            <button className='flex items-center gap-1 text-slate-600 mt-1' onClick={() => setShowAddressModal(true)} >Añadir dirección <PlusIcon size={18} /></button>
                        </div>
                    )
                }
            </div>
            <div className='pb-4 border-b border-slate-200'>
                <p>Contacto</p>
                <input
                    type="text"
                    value={contactValue}
                    onChange={onContactChange}
                    placeholder="Correo o número de WhatsApp"
                    className={`border p-2 w-full mt-2 outline-none rounded ${showContactError ? 'border-red-500' : 'border-slate-400'}`}
                />
                {showContactError && <p className='text-xs text-red-600 mt-1'>Necesitamos al menos un correo o un WhatsApp válido.</p>}
            </div>
            <div className='py-4 border-b border-slate-200'>
                <div className='flex justify-between'>
                    <div className='flex flex-col gap-1 text-slate-400'>
                        <p>Subtotal:</p>
                        <p>Envío:</p>
                    </div>
                    <div className='flex flex-col gap-1 font-medium text-right'>
                        <div>
                            <p>{formatUsd(totalUsd)}</p>
                            <p className='text-xs text-green-700'>{formatBs(totalBs)}</p>
                        </div>
                        <p>Gratis</p>
                    </div>
                </div>
            </div>
            <div className='flex justify-between py-4'>
                <div>
                    <p>Total:</p>
                    {totals?.rateType && <p className='text-[11px] text-slate-400'>{rateLabel(totals.rateType)}</p>}
                </div>
                <div className='font-medium text-right'>
                    <p>{formatUsd(totalUsd)}</p>
                    <p className='text-xs text-green-700'>{formatBs(totalBs)}</p>
                </div>
            </div>
            <button onClick={e => toast.promise(handlePlaceOrder(e), { loading: 'Realizando pedido...', success: 'Pedido realizado', error: (error) => error?.message || 'No se pudo realizar el pedido' })} className='w-full bg-slate-700 text-white py-2.5 rounded hover:bg-slate-900 active:scale-95 transition-all'>Realizar pedido</button>

            {showAddressModal && <AddressModal setShowAddressModal={setShowAddressModal} />}

        </div>
    )
}

export default OrderSummary
