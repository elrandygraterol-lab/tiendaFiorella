'use client'
import { assets } from '@/assets/assets'
import { ChevronRightIcon } from 'lucide-react'
import Image from 'next/image'
import React from 'react'
import CategoriesMarquee from './CategoriesMarquee'

const Hero = () => {

    return (
        <div className='mx-6'>
            <div className='flex max-xl:flex-col gap-8 max-w-7xl mx-auto my-10'>
                <div className='relative flex-1 flex flex-col bg-gradient-to-br from-[#fbe1d6] via-[#f8f8f8] to-[#e6e6e6] rounded-3xl xl:min-h-100 group overflow-hidden border border-black/5'>
                    <div className='p-5 sm:p-16'>
                        <div className='inline-flex items-center gap-3 bg-white/70 text-[#d53a02] pr-4 p-1 rounded-full text-xs sm:text-sm'>
                            <span className='bg-[#d53a02] px-3 py-1 max-sm:ml-1 rounded-full text-white text-xs'>NUEVO</span> Entrega en San Juan de los Morros <ChevronRightIcon className='group-hover:ml-2 transition-all' size={16} />
                        </div>
                        <h2 className='text-3xl sm:text-5xl leading-[1.2] my-3 font-medium bg-gradient-to-r from-[#070707] to-[#d53a02] bg-clip-text text-transparent max-w-xs sm:max-w-md'>
                            Repuestos que mantienen tu moto al máximo.
                        </h2>
                        <Image className='w-24 sm:w-32 h-auto object-contain mt-4 sm:mt-8' src={assets.logo} alt='Logo de FIOMEC' />
                    </div>
                    <Image className='sm:absolute bottom-0 right-0 md:right-10 w-full sm:max-w-sm' src={assets.hero_model_img} alt='' />
                </div>
                <div className='flex flex-col md:flex-row xl:flex-col gap-5 w-full xl:max-w-sm text-sm text-[#5f5f5e]'>
                    <div className='flex-1 flex items-center justify-between w-full bg-[#fae1d6] rounded-3xl p-6 px-8'>
                        <div>
                            <p className='text-3xl font-medium bg-gradient-to-r from-[#070707] to-[#d53a02] bg-clip-text text-transparent max-w-40'>Frenos y filtros</p>
                            <p className='mt-4 max-w-40'>Partes y repuestos de motos</p>
                        </div>
                        <Image className='w-35' src={assets.hero_product_img1} alt='' />
                    </div>
                    <div className='flex-1 flex items-center justify-between w-full bg-[#ececec] rounded-3xl p-6 px-8'>
                        <div>
                            <p className='text-3xl font-medium bg-gradient-to-r from-[#070707] to-[#8d8d8c] bg-clip-text text-transparent max-w-40'>Repuestos y accesorios</p>
                            <p className='mt-4 max-w-40'>Todo para mantener tu moto</p>
                        </div>
                        <Image className='w-35' src={assets.hero_product_img2} alt='' />
                    </div>
                </div>
            </div>
            <CategoriesMarquee />
        </div>

    )
}

export default Hero
