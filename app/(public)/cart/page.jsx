'use client'
import Counter from "@/components/Counter";
import OrderSummary from "@/components/OrderSummary";
import PageTitle from "@/components/PageTitle";
import { deleteItemFromCart } from "@/lib/features/cart/cartSlice";
import { calculateCartTotals, convertUsdToBs, formatBs, formatUsd, rateLabel } from "@/lib/money";
import { Trash2Icon } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

export default function Cart() {

    const { cartItems } = useSelector(state => state.cart);
    const products = useSelector(state => state.product.list);
    const rates = useSelector(state => state.exchange);

    const dispatch = useDispatch();

    const [cartArray, setCartArray] = useState([]);
    const [totals, setTotals] = useState({ lines: [], subtotalUsd: 0, subtotalBs: 0, rateType: "paralelo", exchangeRate: 0 });

    const createCartArray = () => {
        const nextItems = [];
        for (const [key, value] of Object.entries(cartItems)) {
            const product = products.find(product => product.id === key);
            if (product) {
                nextItems.push({
                    ...product,
                    quantity: value,
                });
            }
        }
        setCartArray(nextItems);
        setTotals(calculateCartTotals(nextItems, rates));
    }

    const handleDeleteItemFromCart = (productId) => {
        dispatch(deleteItemFromCart({ productId }))
    }

    useEffect(() => {
        if (products.length > 0) {
            createCartArray();
        }
    }, [cartItems, products, rates]);

    return cartArray.length > 0 ? (
        <div className="min-h-screen mx-6 text-slate-800">

            <div className="max-w-7xl mx-auto ">
                {/* Title */}
                <PageTitle heading="Mi carrito" text="artículos en tu carrito" linkText="Añadir más" />

                <div className="flex items-start justify-between gap-5 max-lg:flex-col">

                    <table className="w-full max-w-4xl text-slate-600 table-auto">
                        <thead>
                            <tr className="max-sm:text-sm">
                                <th className="text-left">Repuesto</th>
                                <th>Cantidad</th>
                                <th>Precio total</th>
                                <th className="max-md:hidden">Quitar</th>
                            </tr>
                        </thead>
                        <tbody>
                            {
                                cartArray.map((item, index) => (
                                    <tr key={index} className="space-x-2">
                                        <td className="flex gap-3 my-4">
                                            <div className="flex gap-3 items-center justify-center bg-white size-18 rounded-md">
                                                <Image src={item.images[0]} className="h-14 w-auto" alt="" width={45} height={45} />
                                            </div>
                                            <div>
                                                <p className="max-sm:text-sm">{item.name}</p>
                                                <p className="text-xs text-slate-500">{[item.brand, item.model].filter(Boolean).join(' · ') || item.category}</p>
                                                <p className="text-xs text-slate-400">{rateLabel(item.rateType)}</p>
                                                <p>{formatUsd(item.price)}</p>
                                                <p className="text-xs text-green-700">{formatBs(convertUsdToBs(item.price, rates, item.rateType))}</p>
                                            </div>
                                        </td>
                                        <td className="text-center">
                                            <Counter productId={item.id} max={item.stock} />
                                        </td>
                                        <td className="text-center">
                                            <p>{formatUsd(item.price * item.quantity)}</p>
                                            <p className="text-xs text-green-700">{formatBs(convertUsdToBs(item.price * item.quantity, rates, item.rateType))}</p>
                                        </td>
                                        <td className="text-center max-md:hidden">
                                            <button onClick={() => handleDeleteItemFromCart(item.id)} className=" text-red-500 hover:bg-red-50 p-2.5 rounded-full active:scale-95 transition-all">
                                                <Trash2Icon size={18} />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            }
                        </tbody>
                    </table>
                    <OrderSummary totalPrice={totals.subtotalUsd} totals={totals} rates={rates} items={cartArray} />
                </div>
            </div>
        </div>
    ) : (
        <div className="min-h-[80vh] mx-6 flex items-center justify-center text-slate-400">
            <h1 className="text-2xl sm:text-4xl font-semibold">Tu carrito está vacío</h1>
        </div>
    )
}