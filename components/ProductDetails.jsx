'use client'

import { addToCart } from "@/lib/features/cart/cartSlice";
import { StarIcon, TagIcon, TruckIcon, CreditCardIcon, UserIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Image from "next/image";
import Counter from "./Counter";
import { useDispatch, useSelector } from "react-redux";
import { convertUsdToBs, formatBs, formatUsd, rateLabel } from "@/lib/money";

const ProductDetails = ({ product }) => {

    const productId = product.id;
    const stock = Math.max(0, Math.floor(Number(product.stock ?? 10)));
    const available = stock > 0;

    const cart = useSelector(state => state.cart.cartItems);
    const rates = useSelector(state => state.exchange);
    const dispatch = useDispatch();

    const router = useRouter()

    const [mainImage, setMainImage] = useState(product.images[0]);

    const addToCartHandler = () => {
        dispatch(addToCart({ productId }))
    }

    const ratings = product.rating ?? [];
    const averageRating = ratings.length
        ? ratings.reduce((acc, item) => acc + item.rating, 0) / ratings.length
        : 0;

    const specs = [
        ["Marca", product.brand],
        ["Modelo", product.model],
        ["Referencia", product.reference],
        ["Compatibilidad", product.compatibility],
        ["Garantía", product.warranty],
    ].filter(([, value]) => value)

    return (
        <div className="flex max-lg:flex-col gap-12">
            <div className="flex max-sm:flex-col-reverse gap-3">
                <div className="flex sm:flex-col gap-3">
                    {product.images.map((image, index) => (
                        <div key={index} onClick={() => setMainImage(product.images[index])} className="bg-slate-100 flex items-center justify-center size-26 rounded-lg group cursor-pointer">
                            <Image src={image} className="group-hover:scale-103 group-active:scale-95 transition" alt="" width={45} height={45} />
                        </div>
                    ))}
                </div>
                <div className="flex justify-center items-center h-100 sm:size-113 bg-slate-100 rounded-lg ">
                    <Image src={mainImage} alt="" width={250} height={250} />
                </div>
            </div>
            <div className="flex-1">
                <h1 className="text-3xl font-semibold text-slate-800">{product.name}</h1>
                <div className='flex items-center mt-2'>
                    {Array(5).fill('').map((_, index) => (
                        <StarIcon key={index} size={14} className='text-transparent mt-0.5' fill={averageRating >= index + 1 ? "#d53a02" : "#d0d0d0"} />
                    ))}
                    <p className="text-sm ml-3 text-slate-500">{ratings.length} Reseñas</p>
                </div>
                {specs.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 mt-6 text-sm">
                        {specs.map(([label, value]) => (
                            <div key={label}>
                                <span className="text-slate-400">{label}: </span>
                                <span className="text-slate-700">{value}</span>
                            </div>
                        ))}
                    </div>
                )}
                <div className="flex flex-wrap items-end gap-x-4 gap-y-1 my-6 text-slate-800">
                    <div>
                        <p className="text-2xl font-semibold">{formatUsd(product.price)}</p>
                        <p className="text-sm text-green-700">{formatBs(convertUsdToBs(product.price, rates, product.rateType))}</p>
                    </div>
                    {Number(product.mrp) > Number(product.price) && (
                        <div className="pb-1">
                            <p className="text-xl text-slate-500 line-through">{formatUsd(product.mrp)}</p>
                            <p className="text-xs text-slate-400 line-through">{formatBs(convertUsdToBs(product.mrp, rates, product.rateType))}</p>
                        </div>
                    )}
                    <p className="text-[11px] uppercase tracking-wide text-slate-400 pb-1">{rateLabel(product.rateType)}</p>
                </div>
                {Number(product.mrp) > Number(product.price) && Number(product.mrp) > 0 && (
                    <div className="flex items-center gap-2 text-slate-500">
                        <TagIcon size={14} />
                        <p>Ahorra {((product.mrp - product.price) / product.mrp * 100).toFixed(0)}% ahora mismo</p>
                    </div>
                )}
                <div className="flex items-end gap-5 mt-10">
                    {
                        cart[productId] && (
                            <div className="flex flex-col gap-3">
                                <p className="text-lg text-slate-800 font-semibold">Cantidad</p>
                                <Counter productId={productId} max={stock} />
                            </div>
                        )
                    }
                    <button
                        onClick={() => !cart[productId] ? addToCartHandler() : router.push('/cart')}
                        disabled={!available}
                        className="bg-slate-800 text-white px-10 py-3 text-sm font-medium rounded hover:bg-slate-900 active:scale-95 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {!available ? 'Sin stock' : (!cart[productId] ? 'Añadir al carrito' : 'Ver carrito')}
                    </button>
                </div>
                <hr className="border-gray-300 my-5" />
                <div className="flex flex-col gap-4 text-slate-500">
                    <p className="flex gap-3"> <TruckIcon className="text-slate-400" /> Entrega en San Juan de los Morros y alrededores </p>
                    <p className="flex gap-3"> <CreditCardIcon className="text-slate-400" /> Pago 100% seguro </p>
                    <p className="flex gap-3"> <UserIcon className="text-slate-400" /> Repuestos con garantía </p>
                </div>

            </div>
        </div>
    )
}

export default ProductDetails