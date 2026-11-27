'use client'
import { useEffect, useRef } from 'react'
import { Provider, useDispatch } from 'react-redux'
import { makeStore } from '../lib/store'
import { fetchAddresses } from '../lib/data/addresses'
import { fetchExchangeRates } from '../lib/data/exchangeRates'
import { PRODUCTS_STORAGE_KEY, fetchProducts } from '../lib/data/products'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { fetchRatings } from '../lib/data/ratings'
import { setProduct } from '../lib/features/product/productSlice'
import { setRatings } from '../lib/features/rating/ratingSlice'
import { setAddresses } from '../lib/features/address/addressSlice'
import { setExchangeRates } from '../lib/features/exchange/exchangeSlice'

const HydrateStore = () => {
  const dispatch = useDispatch()

  useEffect(() => {
    let active = true

    fetchProducts()
      .then((products) => active && dispatch(setProduct(products)))
      .catch(() => {})

    fetchRatings()
      .then((ratings) => active && dispatch(setRatings(ratings)))
      .catch(() => {})

    fetchAddresses()
      .then((addresses) => active && dispatch(setAddresses(addresses)))
      .catch(() => {})

    fetchExchangeRates()
      .then((rates) => active && dispatch(setExchangeRates(rates)))
      .catch(() => {})

    return () => { active = false }
  }, [dispatch])

  useEffect(() => {
    let active = true
    const refreshProducts = () => {
      fetchProducts()
        .then((products) => active && dispatch(setProduct(products)))
        .catch(() => {})
    }
    const onStorage = (event) => {
      if (event.key === PRODUCTS_STORAGE_KEY) refreshProducts()
    }
    window.addEventListener('storage', onStorage)

    let channel
    if (isSupabaseConfigured) {
      channel = supabase
        .channel('fiomec-products-live')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, refreshProducts)
        .subscribe()
    }

    return () => {
      active = false
      window.removeEventListener('storage', onStorage)
      if (channel) supabase.removeChannel(channel)
    }
  }, [dispatch])

  return null
}

export default function StoreProvider({ children }) {
  const storeRef = useRef(undefined)
  if (!storeRef.current) {
    // Create the store instance the first time this renders
    storeRef.current = makeStore()
  }

  return (
    <Provider store={storeRef.current}>
      <HydrateStore />
      {children}
    </Provider>
  )
}
