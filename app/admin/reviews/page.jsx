'use client'
import Loading from "@/components/Loading"
import { fetchRatings } from "@/lib/data/ratings"
import { postJson } from "@/lib/apiClient"
import { StarIcon, Trash2Icon } from "lucide-react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { toast } from "react-hot-toast"

export default function AdminReviews() {

    const router = useRouter()

    const [loading, setLoading] = useState(true)
    const [reviews, setReviews] = useState([])

    const fetchReviews = async () => {
        try {
            setReviews(await fetchRatings())
        } catch (error) {
            toast.error(error?.message || "No se pudieron cargar las reseñas")
        } finally {
            setLoading(false)
        }
    }

    const removeReview = async (review) => {
        if (!confirm(`¿Eliminar la reseña de ${review.user?.name ?? "este cliente"}?`)) return
        const toastId = toast.loading("Eliminando reseña...")
        try {
            await postJson('/api/admin/actions', { action: 'rating.delete', payload: { id: review.id } })
            setReviews((current) => current.filter((item) => item.id !== review.id))
            toast.success("Reseña eliminada", { id: toastId })
        } catch (error) {
            toast.error(error?.message || "No se pudo eliminar la reseña", { id: toastId })
        }
    }

    useEffect(() => {
        fetchReviews()
    }, [])

    if (loading) return <Loading />

    return (
        <div className="text-slate-500 mb-28">
            <h1 className="text-2xl">Reseñas <span className="text-slate-800 font-medium">de clientes</span></h1>

            {reviews.length === 0 ? (
                <p className="mt-5">No hay reseñas todavía</p>
            ) : (
                <div className="mt-5">
                    {
                        reviews.map((review, index) => (
                            <div key={review.id ?? index} className="flex max-sm:flex-col gap-5 sm:items-center justify-between py-6 border-b border-slate-200 text-sm text-slate-600 max-w-4xl">
                                <div>
                                    <div className="flex gap-3">
                                        <Image src={review.user.image} alt="" className="w-10 aspect-square rounded-full" width={100} height={100} />
                                        <div>
                                            <p className="font-medium">{review.user.name}</p>
                                            <p className="font-light text-slate-500">{new Date(review.createdAt).toLocaleDateString('es-ES')}</p>
                                        </div>
                                    </div>
                                    <p className="mt-3 text-slate-500 max-w-xs leading-6">{review.review}</p>
                                </div>
                                <div className="flex flex-col justify-between gap-6 sm:items-end">
                                    <div className="flex flex-col sm:items-end">
                                        <p className="text-slate-400">{review.product?.category}</p>
                                        <p className="font-medium">{review.product?.name}</p>
                                        <div className='flex items-center'>
                                            {Array(5).fill('').map((_, index) => (
                                                <StarIcon key={index} size={17} className='text-transparent mt-0.5' fill={review.rating >= index + 1 ? "#d53a02" : "#d0d0d0"} />
                                            ))}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <button onClick={() => router.push(`/product/${review.product.id}`)} className="bg-slate-100 px-5 py-2 hover:bg-slate-200 rounded transition-all">Ver repuesto</button>
                                        <button onClick={() => removeReview(review)} className="text-slate-400 hover:text-red-600 transition" title="Eliminar reseña">
                                            <Trash2Icon size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    }
                </div>
            )}
        </div>
    )
}
