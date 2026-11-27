import { dummyStoreDashboardData } from "@/assets/assets"
import { fetchCoupons } from "@/lib/data/coupons"
import { fetchOrders } from "@/lib/data/orders"
import { fetchProducts } from "@/lib/data/products"
import { fetchRatings } from "@/lib/data/ratings"
import { fetchStores } from "@/lib/data/stores"
import { isSupabaseConfigured } from "@/lib/supabase"

const sortByDateDesc = (items) =>
    [...items].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

export async function fetchAdminDashboard() {
    const [orders, stores, products, ratings, coupons] = await Promise.all([
        fetchOrders(),
        fetchStores(),
        fetchProducts(),
        fetchRatings(),
        fetchCoupons(),
    ])

    const revenue = orders
        .reduce((sum, order) => sum + Number(order.totalUsd ?? order.total ?? 0), 0)
        .toFixed(2)

    const revenueBs = orders
        .reduce((sum, order) => sum + Number(order.totalBs || 0), 0)
        .toFixed(2)

    const byCategory = products.reduce((acc, product) => {
        acc[product.category] = (acc[product.category] || 0) + 1
        return acc
    }, {})

    return {
        products: products.length,
        revenue,
        revenueBs,
        orders: orders.length,
        stores: stores.length,
        reviews: ratings.length,
        coupons: coupons.length,
        pendingStores: stores.filter((store) => store.status === "pending").length,
        outOfStock: products.filter((product) => !product.inStock),
        byCategory: Object.entries(byCategory)
            .map(([category, count]) => ({ category, count }))
            .sort((a, b) => b.count - a.count),
        recentOrders: sortByDateDesc(orders).slice(0, 5),
        allOrders: orders.map((order) => ({
            createdAt: order.createdAt,
            total: Number(order.totalUsd ?? order.total ?? 0),
            totalUsd: Number(order.totalUsd ?? order.total ?? 0),
            totalBs: Number(order.totalBs || 0),
        })),
    }
}

export async function fetchStoreDashboard() {
    if (!isSupabaseConfigured) return dummyStoreDashboardData

    const [orders, products, ratings] = await Promise.all([
        fetchOrders(),
        fetchProducts(),
        fetchRatings(),
    ])

    return {
        ratings,
        totalOrders: orders.length,
        totalEarnings: orders.reduce((sum, order) => sum + Number(order.totalUsd ?? order.total ?? 0), 0),
        totalEarningsBs: orders.reduce((sum, order) => sum + Number(order.totalBs || 0), 0),
        totalProducts: products.length,
    }
}
