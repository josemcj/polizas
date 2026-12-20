export const handleHttpError = error => {

  if (!error.response) {
    return {
      type: 'network',
      message: 'No hay conexión con el servidor',
    }
  }

  const status = error.response.status

  console.log(error)
  switch (status) {
  case 400:
    return {
      type: 'bad_request',
      message: error.response.data?.message || 'Solicitud inválida',
    }

  case 401:
    return {
      type: 'unauthorized',
      message: 'Sesión expirada',
    }

  case 403:
    return {
      type: 'forbidden',
      message: 'No tienes permisos',
    }

  case 404:
    return {
      type: 'not_found',
      message: 'Recurso no encontrado',
    }

  case 422:
    return {
      type: 'validation',
      message: 'Datos inválidos',
      errors: error.response.data?.errors,
    }

  case 500:
    return {
      type: 'server',
      message: 'Error interno del servidor',
    }

  default:
    return {
      type: 'unknown',
      message: 'Ocurrió un error inesperado',
    }
  }
}
