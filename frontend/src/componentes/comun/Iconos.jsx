// Íconos SVG simples (trazo), para no depender de librerías externas.
const Icono = ({ children, size = 24, ...props }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    {children}
  </svg>
)

export const IconoCalendario = (p) => (
  <Icono {...p}><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></Icono>
)
export const IconoMicrociclo = (p) => (
  <Icono {...p}><path d="M21 12a9 9 0 1 1-3-6.7" /><path d="M21 3v6h-6" /></Icono>
)
export const IconoPlantel = (p) => (
  <Icono {...p}><circle cx="9" cy="7" r="4" /><path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2" /><path d="M16 3.1a4 4 0 0 1 0 7.8M22 21v-2a4 4 0 0 0-3-3.9" /></Icono>
)
export const IconoSesiones = (p) => (
  <Icono {...p}><path d="M9 4h6a1 1 0 0 1 1 1v1H8V5a1 1 0 0 1 1-1z" /><rect x="5" y="5" width="14" height="17" rx="2" /><path d="M9 12h6M9 16h4" /></Icono>
)
export const IconoEjercicios = (p) => (
  <Icono {...p}><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M12 5v14" /><circle cx="12" cy="12" r="3" /></Icono>
)
export const IconoIzquierda = (p) => <Icono {...p}><path d="M15 18l-6-6 6-6" /></Icono>
export const IconoDerecha = (p) => <Icono {...p}><path d="M9 18l6-6-6-6" /></Icono>
export const IconoCerrar = (p) => <Icono {...p}><path d="M18 6L6 18M6 6l12 12" /></Icono>
export const IconoMas = (p) => <Icono {...p}><path d="M12 5v14M5 12h14" /></Icono>
export const IconoPelota = (p) => (
  <Icono {...p}><circle cx="12" cy="12" r="10" /><path d="M12 7l4 3-1.5 5h-5L8 10z" /></Icono>
)
export const IconoSilbato = (p) => (
  <Icono {...p}><circle cx="9" cy="14" r="6" /><path d="M13 10l8-4v4h-6" /></Icono>
)
export const IconoDescanso = (p) => (
  <Icono {...p}><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></Icono>
)
