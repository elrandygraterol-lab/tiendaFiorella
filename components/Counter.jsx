'use client'
import { addToCart, removeFromCart } from "@/lib/features/cart/cartSlice";
import { useDispatch, useSelector } from "react-redux";

const Counter = ({ productId, max }) => {

    const { cartItems } = useSelector(state => state.cart);

    const dispatch = useDispatch();
    const stockLimit = Number.isFinite(Number(max)) ? Math.max(0, Math.floor(Number(max))) : Infinity;

    const addToCartHandler = () => {
        if ((cartItems[productId] || 0) >= stockLimit) return
        dispatch(addToCart({ productId, max: stockLimit }))
    }

    const removeFromCartHandler = () => {
        dispatch(removeFromCart({ productId }))
    }

    return (
        <div className="inline-flex items-center gap-1 sm:gap-3 px-3 py-1 rounded border border-slate-200 max-sm:text-sm text-slate-600">
            <button onClick={removeFromCartHandler} className="p-1 select-none">-</button>
            <p className="p-1">{cartItems[productId]}</p>
            <button onClick={addToCartHandler} disabled={(cartItems[productId] || 0) >= stockLimit} className="p-1 select-none disabled:opacity-40 disabled:cursor-not-allowed">+</button>
        </div>
    )
}

export default Counter