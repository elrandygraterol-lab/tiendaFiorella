import { createSlice } from '@reduxjs/toolkit'

const cartSlice = createSlice({
    name: 'cart',
    initialState: {
        total: 0,
        cartItems: {},
    },
    reducers: {
        addToCart: (state, action) => {
            const { productId, max } = action.payload
            const current = state.cartItems[productId] || 0
            const limit = Number.isFinite(Number(max)) ? Math.max(0, Math.floor(Number(max))) : Infinity
            if (current >= limit) return
            state.cartItems[productId] = current + 1
            state.total += 1
        },
        removeFromCart: (state, action) => {
            const { productId } = action.payload
            if (!state.cartItems[productId]) return
            state.cartItems[productId] -= 1
            if (state.cartItems[productId] === 0) {
                delete state.cartItems[productId]
            }
            state.total -= 1
        },
        deleteItemFromCart: (state, action) => {
            const { productId } = action.payload
            state.total -= state.cartItems[productId] ? state.cartItems[productId] : 0
            delete state.cartItems[productId]
        },
        clearCart: (state) => {
            state.cartItems = {}
            state.total = 0
        },
    }
})

export const { addToCart, removeFromCart, clearCart, deleteItemFromCart } = cartSlice.actions

export default cartSlice.reducer
