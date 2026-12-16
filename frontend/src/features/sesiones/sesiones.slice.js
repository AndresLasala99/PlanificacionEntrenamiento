import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import api, { mensajeDeError } from "../../api/api.js"

const pedido = (nombre, fn) =>
  createAsyncThunk(`sesiones/${nombre}`, async (arg, { rejectWithValue }) => {
    try { return await fn(arg) } catch (error) { return rejectWithValue(mensajeDeError(error)) }
  })

export const cargarSesiones = pedido("cargar", async ({ desde, hasta }) => (await api.get("/sesiones", { params: { desde, hasta } })).data.sesiones)
export const cargarSesion = pedido("cargarUna", async (id) => (await api.get(`/sesiones/${id}`)).data.sesion)
export const crearSesion = pedido("crear", async (datos) => (await api.post("/sesiones", datos)).data.sesion)
export const guardarSesion = pedido("guardar", async ({ id, cambios }) => (await api.patch(`/sesiones/${id}`, cambios)).data.sesion)
export const eliminarSesion = pedido("eliminar", async (id) => { await api.delete(`/sesiones/${id}`); return id })

const sesionesSlice = createSlice({
  name: "sesiones",
  initialState: { lista: [], detalle: {}, cargando: false, error: null },
  reducers: {},
  extraReducers: (b) => {
    const poner = (state, { payload }) => { state.detalle[payload._id] = payload }
    b.addCase(cargarSesiones.pending, (s) => { s.cargando = true; s.error = null })
      .addCase(cargarSesiones.fulfilled, (s, { payload }) => { s.cargando = false; s.lista = payload })
      .addCase(cargarSesiones.rejected, (s, { payload }) => { s.cargando = false; s.error = payload })
      .addCase(cargarSesion.fulfilled, poner)
      .addCase(crearSesion.fulfilled, poner)
      .addCase(guardarSesion.fulfilled, poner)
      .addCase(eliminarSesion.fulfilled, (s, { payload }) => {
        delete s.detalle[payload]
        s.lista = s.lista.filter((x) => x._id !== payload)
      })
  },
})

export default sesionesSlice.reducer
