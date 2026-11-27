export async function postJson(url, body) {
    const response = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
    })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(result.error || "No se pudo completar la acción")
    return result.result
}

export async function postForm(url, formData, errorMessage = "No se pudo completar la acción") {
    const response = await fetch(url, { method: "POST", body: formData })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(result.error || errorMessage)
    return result.result
}

export async function postFile(url, file) {
    const formData = new FormData()
    formData.append("file", file)
    return postForm(url, formData, "No se pudo subir el archivo")
}
