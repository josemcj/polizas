// errors/errorStrategies.js

export const errorStrategies = {
  network: ({ toast }) => {
    toast.error('Sin conexión al servidor')
  },

  unauthorized: ({ toast }) => {
    toast.error('Sesión expirada')

    // opcional: redirect login
  },

  forbidden: ({ toast }) => {
    toast.warning('No tienes permisos')
  },

  validation: ({ toast, error }) => {
    toast.error('Datos inválidos')
    console.log(error.errors)
  },

  server: ({ toast }) => {
    toast.error('Error del servidor')
  },

  default: ({ toast, error }) => {
    toast.error(error.message || 'Error inesperado')
  },
}
