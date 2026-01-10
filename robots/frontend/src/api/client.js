const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'

export const apiGet = async (path, params = {}) => {
  const url = new URL(path, API_URL)
  Object.entries(params).forEach(([key, value]) => {
    if (value && value !== 'all') url.searchParams.set(key, value)
  })

  const res = await fetch(url.toString(), {
    headers: { 'Content-Type': 'application/json' }
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `GET ${path} failed`)
  }
  return res.json()
}

export const apiPost = async (path, body) => {
  const url = new URL(path, API_URL)
  const res = await fetch(url.toString(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `POST ${path} failed`)
  }
  return res.json()
}

