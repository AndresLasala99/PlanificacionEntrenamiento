import axios from "axios"

// En desarrollo la API corre aparte; publicada, la sirve el mismo servidor.
const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:3000/v1" : "/v1")

export const MODO_DEMO = import.meta.env.VITE_DEMO === "true"

const api = axios.create({ baseURL: API_URL })

if (MODO_DEMO) {
  const { adaptadorDemo } = await import("./demo.js")
  api.defaults.adapter = adaptadorDemo
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token")
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

let avisarExpiracion = () => {}
export const alExpirarSesion = (fn) => { avisarExpiracion = fn }

api.interceptors.response.use(
  (r) => r,
  (error) => {
    const url = error.config?.url ?? ""
    if (error.response?.status === 401 && !url.startsWith("/auth/login") && !url.startsWith("/auth/password")) avisarExpiracion()
    return Promise.reject(error)
  },
)

export const mensajeDeError = (error) =>
  error.response?.data?.error?.[0]?.message ||
  error.response?.data?.message ||
  "No se pudo conectar con el servidor."

export default api
