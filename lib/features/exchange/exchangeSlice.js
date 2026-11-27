import { createSlice } from "@reduxjs/toolkit"

const initialState = {
    oficial: null,
    paralelo: null,
    fetchedAt: null,
    source: null,
}

const exchangeSlice = createSlice({
    name: "exchange",
    initialState,
    reducers: {
        setExchangeRates: (state, action) => ({ ...state, ...action.payload }),
    },
})

export const { setExchangeRates } = exchangeSlice.actions
export default exchangeSlice.reducer
