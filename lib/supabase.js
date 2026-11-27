import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabasePublishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
    || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey)

export const supabase = isSupabaseConfigured
    ? createClient(supabaseUrl, supabasePublishableKey)
    : null

export const TABLES = {
    users: "users",
    stores: "stores",
    products: "products",
    orders: "orders",
    orderItems: "order_items",
    ratings: "ratings",
    addresses: "addresses",
    coupons: "coupons",
    newsletters: "newsletters",
    settings: "settings",
    exchangeRates: "exchange_rates",
}

export const PRODUCTS_TABLE = TABLES.products
export const PRODUCT_IMAGES_BUCKET = "product-images"

// La app no usa autenticación: se asocia la actividad a este usuario por defecto.
export const DEFAULT_USER_ID = "user_1"
