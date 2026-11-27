'use client'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import ProductCard from './ProductCard'

const MobileProductCarousel = ({ products = [] }) => {
    const trackRef = useRef(null)
    const [index, setIndex] = useState(0)
    const [canPrev, setCanPrev] = useState(false)
    const [canNext, setCanNext] = useState(products.length > 1)

    const syncState = useCallback(() => {
        const track = trackRef.current
        if (!track) return
        const items = [...track.querySelectorAll('[data-carousel-item]')]
        if (!items.length) return

        const center = track.scrollLeft + track.clientWidth / 2
        let closest = 0
        let shortestDistance = Infinity
        items.forEach((item, itemIndex) => {
            const itemCenter = item.offsetLeft + item.offsetWidth / 2
            const distance = Math.abs(itemCenter - center)
            if (distance < shortestDistance) {
                shortestDistance = distance
                closest = itemIndex
            }
        })

        setIndex(closest)
        setCanPrev(closest > 0)
        setCanNext(closest < items.length - 1)
    }, [])

    const scrollToIndex = useCallback((nextIndex) => {
        const track = trackRef.current
        const target = track?.querySelector(`[data-carousel-index="${nextIndex}"]`)
        if (!track || !target) return
        track.scrollTo({
            left: target.offsetLeft - (track.clientWidth - target.clientWidth) / 2,
            behavior: 'smooth',
        })
    }, [])

    useEffect(() => {
        const track = trackRef.current
        if (track) track.scrollTo({ left: 0, behavior: 'auto' })
        setIndex(0)
        const frame = requestAnimationFrame(syncState)
        return () => cancelAnimationFrame(frame)
    }, [products, syncState])

    if (!products.length) return null

    const move = (direction) => {
        scrollToIndex(Math.min(products.length - 1, Math.max(0, index + direction)))
    }

    return (
        <div className='mt-8 sm:hidden'>
            <div className='mb-3 flex items-center justify-between gap-3'>
                <p className='text-xs text-slate-500'>Desliza para ver todos los repuestos</p>
                <div className='flex shrink-0 items-center gap-2'>
                    <button
                        type='button'
                        aria-label='Producto anterior'
                        disabled={!canPrev}
                        onClick={() => move(-1)}
                        className='grid size-8 place-items-center rounded-full border border-slate-200 text-slate-600 transition hover:border-slate-400 disabled:cursor-not-allowed disabled:opacity-40'
                    >
                        <ChevronLeftIcon size={16} />
                    </button>
                    <span className='min-w-10 text-center text-xs text-slate-500'>
                        {index + 1}/{products.length}
                    </span>
                    <button
                        type='button'
                        aria-label='Producto siguiente'
                        disabled={!canNext}
                        onClick={() => move(1)}
                        className='grid size-8 place-items-center rounded-full border border-slate-200 text-slate-600 transition hover:border-slate-400 disabled:cursor-not-allowed disabled:opacity-40'
                    >
                        <ChevronRightIcon size={16} />
                    </button>
                </div>
            </div>

            <div
                ref={trackRef}
                onScroll={syncState}
                role='region'
                aria-label='Carrusel de repuestos'
                className='no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3'
            >
                {products.map((product, itemIndex) => (
                    <div
                        key={product.id}
                        data-carousel-item
                        data-carousel-index={itemIndex}
                        className='w-[78%] max-w-[260px] shrink-0 snap-center'
                    >
                        <ProductCard product={product} landing compact />
                    </div>
                ))}
            </div>

            {products.length > 1 && (
                <div className='mt-2 flex justify-center gap-1.5'>
                    {products.map((product, dotIndex) => (
                        <button
                            key={product.id}
                            type='button'
                            aria-label={`Ir al producto ${dotIndex + 1}`}
                            aria-current={index === dotIndex}
                            onClick={() => scrollToIndex(dotIndex)}
                            className={`h-1.5 rounded-full transition-all ${index === dotIndex ? 'w-5 bg-[#d53a02]' : 'w-1.5 bg-slate-300'}`}
                        />
                    ))}
                </div>
            )}
        </div>
    )
}

export default MobileProductCarousel
