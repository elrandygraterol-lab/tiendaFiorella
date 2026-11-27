'use client'
import { convertUsdToBs, formatBs, formatUsd, rateLabel } from '@/lib/money'
import { addToCart } from '@/lib/features/cart/cartSlice'
import { StarIcon } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useDispatch, useSelector } from 'react-redux'

const ProductCard = ({ product, landing = false, compact = false }) => {

    const rates = useSelector(state => state.exchange)
    const { cartItems } = useSelector(state => state.cart)
    const dispatch = useDispatch()

    const ratings = product.rating ?? []
    const rating = ratings.length
        ? Math.round(ratings.reduce((acc, curr) => acc + curr.rating, 0) / ratings.length)
        : 0
    const details = [product.brand, product.model].filter(Boolean).join(' · ')
    const stock = Math.max(0, Math.floor(Number(product.stock ?? (product.inStock === false ? 0 : 10))))
    const isOutOfStock = stock === 0
    const quantityInCart = cartItems[product.id] || 0
    const canAddToCart = !isOutOfStock && quantityInCart < stock

    const addToCartHandler = () => {
        if (!canAddToCart) return
        dispatch(addToCart({ productId: product.id }))
    }

    const cardClass = compact
        ? 'w-full max-w-60 min-w-0 overflow-hidden border-[1px] border-solid border-black/10 rounded-xl bg-white p-2.5'
        : landing
            ? 'w-full max-w-60 min-w-0 overflow-hidden border-[1px] border-solid border-black/10 rounded-xl p-3'
            : 'w-full max-w-60 min-w-0'

    const imageAreaClass = compact ? 'h-28' : landing ? 'h-32 sm:h-52' : 'h-40 sm:h-68'
    const imageClass = compact ? 'max-h-20' : landing ? 'max-h-24 sm:max-h-32' : 'max-h-30 sm:max-h-40'

    return (
        <div className={`group max-xl:mx-auto ${cardClass}`}>
            <Link href={`/product/${product.id}`} className='block min-w-0'>
                <div className={`relative bg-[#F5F5F5] w-full rounded-lg flex items-center justify-center ${imageAreaClass}`}>
                    {isOutOfStock && (
                        <span className='absolute top-2 left-2 z-10 rounded-full bg-red-600 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white shadow-sm'>
                            Agotado
                        </span>
                    )}
                    <Image
                        width={500}
                        height={500}
                        className={`${imageClass} w-auto transition duration-300 ${isOutOfStock ? 'opacity-50 grayscale' : 'group-hover:scale-115'}`}
                        src={product.images[0]}
                        alt=""
                    />
                </div>
                <div className={`flex w-full min-w-0 justify-between gap-2 text-sm text-slate-800 max-w-full ${landing || compact ? 'pt-1' : 'pt-2'}`}>
                    <div className='min-w-0 flex-1'>
                        <p className='truncate'>{product.name}</p>
                        {!compact && details && <p className='text-xs text-slate-400 truncate'>{details}</p>}
                        <div className='flex'>
                            {Array(5).fill('').map((_, index) => (
                                <StarIcon key={index} size={14} className='text-transparent mt-0.5' fill={rating >= index + 1 ? "#d53a02" : "#d0d0d0"} />
                            ))}
                        </div>
                        {!compact && <p className='text-[10px] uppercase tracking-wide text-slate-400'>{rateLabel(product.rateType)}</p>}
                    </div>
                    <div className='min-w-0 shrink-0 max-w-[48%] text-right'>
                        {Number(product.mrp) > Number(product.price) && (
                            <p className='text-xs line-through text-slate-400 truncate'>{formatUsd(product.mrp)}</p>
                        )}
                        <p className='truncate font-semibold text-orange-600'>{formatUsd(product.price)}</p>
                        <p className='truncate text-[10px] text-green-700 sm:text-xs'>{formatBs(convertUsdToBs(product.price, rates, product.rateType))}</p>
                    </div>
                </div>
            </Link>
            {landing || compact ? (
                <button
                    type='button'
                    onClick={addToCartHandler}
                    disabled={!canAddToCart}
                    className='mt-2 w-full max-w-60 bg-[#d53a02] text-white py-1.5 text-xs font-medium rounded hover:bg-[#b83202] active:scale-[0.98] transition disabled:opacity-50 disabled:cursor-not-allowed'
                >
                    {isOutOfStock ? 'Agotado' : compact ? 'Añadir' : 'Añadir al carrito'}
                </button>
            ) : null}
        </div>
    )
}

export default ProductCard
