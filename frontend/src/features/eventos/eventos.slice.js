import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import api, { mensajeDeError } from "../../api/api.js"

export const cargarEventos = createAsyncThunk("eventos/cargar", async ({ desde, hasta }, { rejectWithValue }) => {
  try {
    const { data } = await api.get("/eventos", { params: { desde, hasta } })
    return { desde, hasta, eventos: data.eventos }
  } catch (error) {
    return rejectWithValue(mensajeDeError(error))
  }
})

export const crearEvento = createAsyncThunk("eventos/crear", async (evento, { rejectWithValue }) => {
  try {
    const { data } = await api.post("/eventos", evento)
    return data.evento
  } catch (error) {
    return rejectWithValue(mensajeDeError(error))
  }
})

export const actualizarEvento = createAsyncThunk("eventos/actualizar", async ({ id, cambios }, { rejectWithValue }) => {
  try {
    const { data } = await api.patch(`/eventos/${id}`, cambios)
    return data.evento
  } catch (error) {
    return rejectWithValue(mensajeDeError(error))
  }
})

export const eliminarEvento = createAsyncThunk("eventos/eliminar", async (id, { rejectWithValue }) => {
  try {
    await api.delete(`/eventos/${id}`)
    return id
  } catch (error) {
    return rejectWithValue(mensajeDeError(error))
  }
})

const eventosSlice = createSlice({
  name: "eventos",
  initialState: {
    porId: {},
    cargando: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(cargarEventos.pending, (state) => {
        state.cargando = true
        state.error = null
      })
      .addCase(cargarEventos.fulfilled, (state, { payload }) => {
        state.cargando = false
        // Reemplaza lo que había en ese rango por lo que devuelve el servidor.
        for (const [id, e] of Object.entries(state.porId)) {
          if (e.fecha >= payload.desde && e.fecha <= payload.hasta) delete state.porId[id]
        }
        for (const e of payload.eventos) state.porId[e._id] = e
      })
      .addCase(cargarEventos.rejected, (state, { payload }) => {
        state.cargando = false
        state.error = payload
      })
      .addCase(crearEvento.fulfilled, (state, { payload }) => {
        state.porId[payload._id] = payload
      })
      .addCase(actualizarEvento.fulfilled, (state, { payload }) => {
        state.porId[payload._id] = payload
      })
      .addCase(eliminarEvento.fulfilled, (state, { payload }) => {
        delete state.porId[payload]
      })
  },
})

const ORDEN_TIPO = { partido: 0, entrenamiento: 1, libre: 2 }
const ORDEN_TURNO = { manana: 0, tarde: 1 }

export const ordenarEventos = (a, b) =>
  (ORDEN_TIPO[a.tipo] - ORDEN_TIPO[b.tipo]) ||
  ((ORDEN_TURNO[a.turno] ?? 0) - (ORDEN_TURNO[b.turno] ?? 0)) ||
  (a.hora || "").localeCompare(b.hora || "")

// Devuelve { "2026-12-20": [eventos…] }
export const agruparPorFecha = (porId) => {
  const mapa = {}
  for (const e of Object.values(porId)) (mapa[e.fecha] ||= []).push(e)
  for (const lista of Object.values(mapa)) lista.sort(ordenarEventos)
  return mapa
}

export default eventosSlice.reducer
