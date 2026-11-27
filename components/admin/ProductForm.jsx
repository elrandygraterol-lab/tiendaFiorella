'use client'
import { assets } from "@/assets/assets"
import { fetchExchangeRates } from "@/lib/data/exchangeRates"
import { postFile } from "@/lib/apiClient"
import { setExchangeRates } from "@/lib/features/exchange/exchangeSlice"
import { RATE_TYPES, convertUsdToBs, formatBs, formatRate, rateLabel } from "@/lib/money"
import Image from "next/image"
import { useState } from "react"
import { toast } from "react-hot-toast"
import { useDispatch, useSelector } from "react-redux"

const categories = ['Frenos', 'Motor', 'Transmisión', 'Suspensión', 'Eléctrico', 'Llantas', 'Accesorios', 'Repuestos']

const ProductForm = ({ initialData = {}, onSubmit, submitLabel = "Añadir repuesto", successMessage = "Repuesto guardado" }) => {

    const [images, setImages] = useState({
        1: initialData.images?.[0] ?? null,
        2: initialData.images?.[1] ?? null,
        3: initialData.images?.[2] ?? null,
        4: initialData.images?.[3] ?? null,
    })
    const [productInfo, setProductInfo] = useState({
        name: initialData.name ?? "",
        description: initialData.description ?? "",
        brand: initialData.brand ?? "",
        model: initialData.model ?? "",
        reference: initialData.reference ?? "",
        compatibility: initialData.compatibility ?? "",
        warranty: initialData.warranty ?? "",
        rateType: initialData.rateType ?? "paralelo",
        mrp: initialData.mrp ?? 0,
        price: initialData.price ?? 0,
        category: initialData.category ?? "",
        stock: initialData.stock ?? 10,
    })
    const [loading, setLoading] = useState(false)
    const [refreshingRates, setRefreshingRates] = useState(false)
    const dispatch = useDispatch()
    const rates = useSelector(state => state.exchange)

    const onChangeHandler = (e) => {
        setProductInfo({ ...productInfo, [e.target.name]: e.target.value })
    }

    const handleRefreshRates = async () => {
        setRefreshingRates(true)
        try {
            const nextRates = await fetchExchangeRates({ refresh: true })
            dispatch(setExchangeRates(nextRates))
            toast.success("Tasas de cambio actualizadas")
        } catch (error) {
            toast.error(error?.message || "No se pudieron actualizar las tasas")
        } finally {
            setRefreshingRates(false)
        }
    }

    const previewSrc = (image) => {
        if (!image) return assets.upload_area
        if (typeof image === "string") return image
        if (image.src) return image.src
        return URL.createObjectURL(image)
    }

    const buildPayload = async () => {
        const uploadedImages = await Promise.all(
            Object.values(images)
                .filter(Boolean)
                .map(async (image) => {
                    if (typeof image === "string") return image
                    if (image.src) return image.src
                    return postFile('/api/admin/upload', image)
                })
        )

        const stock = Math.max(0, Math.floor(Number(productInfo.stock) || 0))

        return {
            name: productInfo.name,
            description: productInfo.description,
            brand: productInfo.brand,
            model: productInfo.model,
            reference: productInfo.reference,
            compatibility: productInfo.compatibility,
            warranty: productInfo.warranty,
            rateType: productInfo.rateType,
            mrp: Number(productInfo.mrp),
            price: Number(productInfo.price),
            category: productInfo.category,
            stock,
            inStock: stock > 0,
            images: uploadedImages,
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        const toastId = toast.loading("Guardando repuesto...")
        try {
            const payload = await buildPayload()
            await onSubmit(payload)
            toast.success(successMessage, { id: toastId })
        } catch (error) {
            toast.error(error?.message || "Ocurrió un error", { id: toastId })
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="text-slate-500 mb-28">
            <p className="mt-7">Imágenes del repuesto</p>

            <div className="flex gap-3 mt-4">
                {Object.keys(images).map((key) => (
                    <label key={key} htmlFor={`images${key}`}>
                        <Image width={300} height={300} className='h-15 w-auto border border-slate-200 rounded cursor-pointer object-contain' src={previewSrc(images[key])} alt="" />
                        <input type="file" accept='image/*' id={`images${key}`} onChange={e => setImages({ ...images, [key]: e.target.files[0] })} hidden />
                    </label>
                ))}
            </div>

            <label className="flex flex-col gap-2 my-6 ">
                Nombre
                <input type="text" name="name" onChange={onChangeHandler} value={productInfo.name} placeholder="Ingresa el nombre del repuesto" className="w-full max-w-sm p-2 px-4 outline-none border border-slate-200 rounded" required />
            </label>

            <label className="flex flex-col gap-2 my-6 ">
                Descripción
                <textarea name="description" onChange={onChangeHandler} value={productInfo.description} placeholder="Ingresa la descripción del repuesto" rows={5} className="w-full max-w-sm p-2 px-4 outline-none border border-slate-200 rounded resize-none" required />
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-sm">
                <label className="flex flex-col gap-2">
                    Marca
                    <input type="text" name="brand" onChange={onChangeHandler} value={productInfo.brand} placeholder="Ej. Brembo" className="w-full p-2 px-4 outline-none border border-slate-200 rounded" required />
                </label>
                <label className="flex flex-col gap-2">
                    Modelo
                    <input type="text" name="model" onChange={onChangeHandler} value={productInfo.model} placeholder="Ej. CBX 150" className="w-full p-2 px-4 outline-none border border-slate-200 rounded" />
                </label>
                <label className="flex flex-col gap-2">
                    Referencia / SKU
                    <input type="text" name="reference" onChange={onChangeHandler} value={productInfo.reference} placeholder="Ej. BR-1187" className="w-full p-2 px-4 outline-none border border-slate-200 rounded" />
                </label>
                <label className="flex flex-col gap-2">
                    Garantía
                    <input type="text" name="warranty" onChange={onChangeHandler} value={productInfo.warranty} placeholder="Ej. 3 meses" className="w-full p-2 px-4 outline-none border border-slate-200 rounded" />
                </label>
                <label className="flex flex-col gap-2 sm:col-span-2">
                    Compatibilidad
                    <input type="text" name="compatibility" onChange={onChangeHandler} value={productInfo.compatibility} placeholder="Ej. Honda CBX 150, Yamaha YBR 125" className="w-full p-2 px-4 outline-none border border-slate-200 rounded" />
                </label>
            </div>

            <div className="my-6 max-w-sm p-4 border border-slate-200 rounded">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="font-medium text-slate-600">Tasa para este repuesto</p>
                        <p className="text-xs text-slate-400 mt-1">Capturas en USD; mostramos el equivalente en Bs con la tasa elegida.</p>
                    </div>
                    <button type="button" onClick={handleRefreshRates} disabled={refreshingRates} className="text-xs border border-slate-200 rounded px-3 py-1.5 hover:bg-slate-50 disabled:opacity-60">
                        {refreshingRates ? "Actualizando..." : "Actualizar tasas"}
                    </button>
                </div>
                <div className="flex flex-col gap-2 mt-4">
                    {RATE_TYPES.map((type) => (
                        <label key={type} className="flex flex-wrap items-center gap-2 cursor-pointer">
                            <input type="radio" name="rateType" value={type} checked={productInfo.rateType === type} onChange={onChangeHandler} className="accent-green-600" />
                            <span>{rateLabel(type)}: {formatRate(rates[type])}</span>
                        </label>
                    ))}
                </div>
            </div>

            <div className="flex gap-5">
                <label className="flex flex-col gap-2 ">
                    Precio real (USD)
                    <input type="number" name="mrp" onChange={onChangeHandler} value={productInfo.mrp} placeholder="0" className="w-full max-w-45 p-2 px-4 outline-none border border-slate-200 rounded resize-none" required />
                    <span className="text-xs text-slate-400">≈ {formatBs(convertUsdToBs(productInfo.mrp, rates, productInfo.rateType))}</span>
                </label>
                <label className="flex flex-col gap-2 ">
                    Precio de oferta (USD)
                    <input type="number" name="price" onChange={onChangeHandler} value={productInfo.price} placeholder="0" className="w-full max-w-45 p-2 px-4 outline-none border border-slate-200 rounded resize-none" required />
                    <span className="text-xs text-slate-400">≈ {formatBs(convertUsdToBs(productInfo.price, rates, productInfo.rateType))}</span>
                </label>
            </div>

            <select onChange={e => setProductInfo({ ...productInfo, category: e.target.value })} value={productInfo.category} className="w-full max-w-sm p-2 px-4 my-6 outline-none border border-slate-200 rounded" required>
                <option value="">Selecciona una categoría</option>
                {categories.map((category) => (
                    <option key={category} value={category}>{category}</option>
                ))}
            </select>

            <label className="flex flex-col gap-2 my-6">
                Cantidad en stock
                <input type="number" name="stock" min="0" step="1" onChange={onChangeHandler} value={productInfo.stock} placeholder="0" className="w-full max-w-sm p-2 px-4 outline-none border border-slate-200 rounded" required />
                <span className="text-xs text-slate-400">El repuesto se marca sin stock automáticamente cuando la cantidad es 0.</span>
            </label>

            <br />

            <button disabled={loading} className="bg-slate-800 text-white px-6 mt-7 py-2 hover:bg-slate-900 rounded transition disabled:opacity-60">{submitLabel}</button>
        </form>
    )
}

export default ProductForm
