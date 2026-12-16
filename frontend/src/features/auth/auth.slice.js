import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import api, { mensajeDeError } from "../../api/api.js"

const pedido = (nombre, fn) =>
  createAsyncThunk(`auth/${nombre}`, async (arg, { rejectWithValue }) => {
    try { return await fn(arg) } catch (error) { return rejectWithValue(mensajeDeError(error)) }
  })

export const consultarEstado = pedido("estado", async () => (await api.get("/auth/estado")).data)
export const ingresar = pedido("ingresar", async (datos) => (await api.post("/auth/login", datos)).data)
export const crearCuenta = pedido("crearCuenta", async (datos) => (await api.post("/auth/registro", datos)).data)
export const cargarUsuario = pedido("yo", async () => (await api.get("/auth/yo")).data.usuario)
export const cambiarPassword = pedido("password", async (datos) => (await api.patch("/auth/password", datos)).data)

const leerUsuario = () => {
  try { return JSON.parse(localStorage.getItem("usuario")) } catch { return null }
}

const authSlice = createSlice({
  name: "auth",
  initialState: {
    token: localStorage.getItem("token"),
    usuario: leerUsuario(),
    hayCuenta: null, // null = todavía no se sabe
  },
  reducers: {
    salir: (state) => {
      state.token = null
      state.usuario = null
      localStorage.removeItem("token")
      localStorage.removeItem("usuario")
    },
  },
  extraReducers: (b) => {
    const entrar = (state, { payload }) => {
      state.token = payload.token
      state.usuario = payload.usuario
      state.hayCuenta = true
      localStorage.setItem("token", payload.token)
      localStorage.setItem("usuario", JSON.stringify(payload.usuario))
    }
    b.addCase(consultarEstado.fulfilled, (s, { payload }) => { s.hayCuenta = payload.hayCuenta })
      .addCase(consultarEstado.rejected, (s) => { s.hayCuenta = true }) // sin conexión: se muestra el ingreso normal
      .addCase(ingresar.fulfilled, entrar)
      .addCase(crearCuenta.fulfilled, entrar)
      .addCase(cargarUsuario.fulfilled, (s, { payload }) => {
        s.usuario = payload
        localStorage.setItem("usuario", JSON.stringify(payload))
      })
  },
})

export const { salir } = authSlice.actions
export default authSlice.reducer
