import { createAsyncThunk, createSlice } from "@reduxjs/toolkit"
import api, { mensajeDeError } from "../../api/api.js"

const pedido = (nombre, fn) =>
  createAsyncThunk(`ejercicios/${nombre}`, async (arg, { rejectWithValue }) => {
    try { return await fn(arg) } catch (error) { return rejectWithValue(mensajeDeError(error)) }
  })

export const cargarEjercicios = pedido("cargar", async () => (await api.get("/ejercicios")).data.ejercicios)
export const crearEjercicio = pedido("crear", async (datos) => (await api.post("/ejercicios", datos)).data.ejercicio)
export const actualizarEjercicio = pedido("actualizar", async ({ id, cambios }) => (await api.patch(`/ejercicios/${id}`, cambios)).data.ejercicio)
export const eliminarEjercicio = pedido("eliminar", async (id) => { await api.delete(`/ejercicios/${id}`); return id })

const ejerciciosSlice = createSlice({
  name: "ejercicios",
  initialState: { lista: [], cargada: false, cargando: false, error: null },
  reducers: {},
  extraReducers: (b) => {
    const poner = (state, { payload }) => {
      state.lista = [payload, ...state.lista.filter((e) => e._id !== payload._id)]
    }
    b.addCase(cargarEjercicios.pending, (s) => { s.cargando = true; s.error = null })
      .addCase(cargarEjercicios.fulfilled, (s, { payload }) => { s.cargando = false; s.cargada = true; s.lista = payload })
      .addCase(cargarEjercicios.rejected, (s, { payload }) => { s.cargando = false; s.error = payload })
      .addCase(crearEjercicio.fulfilled, poner)
      .addCase(actualizarEjercicio.fulfilled, poner)
      .addCase(eliminarEjercicio.fulfilled, (s, { payload }) => { s.lista = s.lista.filter((e) => e._id !== payload) })
  },
})

export default ejerciciosSlice.reducer
