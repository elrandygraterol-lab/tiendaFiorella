'use client'
import { ArrowRight, StarIcon } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useState } from "react"

const ProductDescription = ({ product }) => {

    const [selectedTab, setSelectedTab] = useState('Descripción')

    const specs = [
        ["Marca", product.brand],
        ["Modelo", product.model],
        ["Referencia", product.reference],
        ["Compatibilidad", product.compatibility],
        ["Garantía", product.warranty],
    ].filter(([, value]) => value)

    return (
        <div className="my-18 text-sm text-slate-600">

            {/* Tabs */}
            <div className="flex border-b border-slate-200 mb-6 max-w-2xl">
                {['Descripción', 'Ficha técnica', 'Reseñas'].map((tab, index) => (
                    <button className={`${tab === selectedTab ? 'border-b-[1.5px] font-semibold' : 'text-slate-400'} px-3 py-2 font-medium`} key={index} onClick={() => setSelectedTab(tab)}>
                        {tab}
                    </button>
                ))}
            </div>

            {/* Description */}
            {selectedTab === "Descripción" && (
                <p className="max-w-xl">{product.description}</p>
            )}

            {selectedTab === "Ficha técnica" && (
                <div className="max-w-xl divide-y divide-slate-200 border-y border-slate-200">
                    {specs.length === 0 ? (
                        <p className="py-4">Este repuesto aún no tiene ficha técnica registrada.</p>
                    ) : specs.map(([label, value]) => (
                        <div key={label} className="flex flex-wrap gap-2 py-3">
                            <span className="w-32 shrink-0 text-slate-400">{label}</span>
                            <span className="text-slate-700">{value}</span>
                        </div>
                    ))}
                </div>
            )}

            {/* Reviews */}
            {selectedTab === "Reseñas" && (
                <div className="flex flex-col gap-3 mt-14">
                    {(product.rating ?? []).map((item,index) => (
                        <div key={index} className="flex gap-5 mb-10">
                            <Image src={item.user.image} alt="" className="size-10 rounded-full" width={100} height={100} />
                            <div>
                                <div className="flex items-center" >
                                    {Array(5).fill('').map((_, index) => (
                                        <StarIcon key={index} size={18} className='text-transparent mt-0.5' fill={item.rating >= index + 1 ? "#d53a02" : "#d0d0d0"} />
                                    ))}
                                </div>
                                <p className="text-sm max-w-lg my-4">{item.review}</p>
                                <p className="font-medium text-slate-800">{item.user.name}</p>
                                <p className="mt-3 font-light">{new Date(item.createdAt).toLocaleDateString('es-ES')}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Store Page */}
            <div className="flex gap-3 mt-14">
                <Image src={product.store.logo} alt="" className="size-11 rounded-full ring ring-slate-400" width={100} height={100} />
                <div>
                    <p className="font-medium text-slate-600">Repuesto de {product.store.name}</p>
                    <Link href={`/shop/${product.store.username}`} className="flex items-center gap-1.5 text-green-500"> ver tienda <ArrowRight size={14} /></Link>
                </div>
            </div>
        </div>
    )
}

export default ProductDescription