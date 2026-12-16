import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import api, { mensajeDeError } from "../../api/api.js"

const pedido = (nombre, fn) =>
  createAsyncThunk(`plantel/${nombre}`, async (arg, { rejectWithValue }) => {
    try {
      return await fn(arg)
    } catch (error) {
      return rejectWithValue(mensajeDeError(error))
    }
  })

export const cargarPlantel = pedido("cargar", async () => (await api.get("/jugadores")).data.jugadores)
export const cargarJugador = pedido("cargarJugador", async (id) => (await api.get(`/jugadores/${id}`)).data.jugador)
export const crearJugador = pedido("crear", async (datos) => (await api.post("/jugadores", datos)).data.jugador)
export const actualizarJugador = pedido("actualizar", async ({ id, cambios }) => (await api.patch(`/jugadores/${id}`, cambios)).data.jugador)
export const eliminarJugador = pedido("eliminar", async (id) => { await api.delete(`/jugadores/${id}`); return id })
export const agregarLesion = pedido("agregarLesion", async ({ id, lesion }) => (await api.post(`/jugadores/${id}/lesiones`, lesion)).data.jugador)
export const actualizarLesion = pedido("actualizarLesion", async ({ id, lesionId, cambios }) => (await api.patch(`/jugadores/${id}/lesiones/${lesionId}`, cambios)).data.jugador)
export const eliminarLesion = pedido("eliminarLesion", async ({ id, lesionId }) => (await api.delete(`/jugadores/${id}/lesiones/${lesionId}`)).data.jugador)
export const importarPlantel = pedido("importar", async (datos) => (await api.post("/jugadores/importar", datos)).data.resultado)

const hoy = () => new Date().toISOString().slice(0, 10)

// Versión resumida para la lista (igual a la que arma la API)
const resumir = (j) => ({
  _id: j._id, dorsal: j.dorsal, nombre: j.nombre, apellido: j.apellido, posicion: j.posicion,
  piernaHabil: j.piernaHabil, fechaNacimiento: j.fechaNacimiento, estado: j.estado,
  partidos: j.minutos.length,
  minutosTotales: j.minutos.reduce((s, m) => s + m.minutos, 0),
  lesionActiva: j.lesiones.find((l) => !l.altaReal && l.inicio <= hoy()) ?? null,
})

const plantelSlice = createSlice({
  name: "plantel",
  initialState: { lista: [], cargada: false, cargando: false, error: null, detalle: {} },
  reducers: {},
  extraReducers: (builder) => {
    const ponerJugador = (state, { payload }) => {
      state.detalle[payload._id] = payload
      const r = resumir(payload)
      const i = state.lista.findIndex((j) => j._id === payload._id)
      if (i >= 0) state.lista[i] = r
      else state.lista.push(r)
      state.lista.sort((a, b) => a.dorsal - b.dorsal)
    }
    builder
      .addCase(cargarPlantel.pending, (state) => { state.cargando = true; state.error = null })
      .addCase(cargarPlantel.fulfilled, (state, { payload }) => {
        state.cargando = false
        state.cargada = true
        state.lista = payload
      })
      .addCase(cargarPlantel.rejected, (state, { payload }) => { state.cargando = false; state.error = payload })
      .addCase(cargarJugador.fulfilled, ponerJugador)
      .addCase(crearJugador.fulfilled, ponerJugador)
      .addCase(actualizarJugador.fulfilled, ponerJugador)
      .addCase(agregarLesion.fulfilled, ponerJugador)
      .addCase(actualizarLesion.fulfilled, ponerJugador)
      .addCase(eliminarLesion.fulfilled, ponerJugador)
      .addCase(eliminarJugador.fulfilled, (state, { payload }) => {
        state.lista = state.lista.filter((j) => j._id !== payload)
        delete state.detalle[payload]
      })
      .addCase(importarPlantel.fulfilled, (state) => { state.cargada = false; state.detalle = {} })
  },
})

export default plantelSlice.reducer
