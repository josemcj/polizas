import { describe, it, expect } from 'vitest'
import { handleHttpError } from '@/utils/handleHttpError'

describe('handleHttpError', () => {

  // ❌ Network error (sin response)
  it('detecta error de red', () => {
    const error = {}

    const result = handleHttpError(error)

    expect(result.type).toBe('network')
    expect(result.message).toContain('conexión')
  })

  // ❌ 400
  it('maneja error 400', () => {
    const error = {
      response: {
        status: 400,
        data: { message: 'Bad request custom' },
      },
    }

    const result = handleHttpError(error)

    expect(result.type).toBe('bad_request')
    expect(result.message).toBe('Bad request custom')
  })

  // ❌ 401
  it('maneja error 401', () => {
    const error = {
      response: { status: 401, data: {} },
    }

    const result = handleHttpError(error)

    expect(result.type).toBe('unauthorized')
    expect(result.message).toContain('Sesión')
  })

  // ❌ 403
  it('maneja error 403', () => {
    const error = {
      response: { status: 403, data: {} },
    }

    const result = handleHttpError(error)

    expect(result.type).toBe('forbidden')
  })

  // ❌ 404
  it('maneja error 404', () => {
    const error = {
      response: { status: 404, data: {} },
    }

    const result = handleHttpError(error)

    expect(result.type).toBe('not_found')
  })

  // ❌ 422
  it('maneja error 422 con errores de validación', () => {
    const error = {
      response: {
        status: 422,
        data: {
          errors: { name: ['Required'] },
        },
      },
    }

    const result = handleHttpError(error)

    expect(result.type).toBe('validation')
    expect(result.errors).toBeDefined()
  })

  // ❌ 500
  it('maneja error 500', () => {
    const error = {
      response: { status: 500, data: {} },
    }

    const result = handleHttpError(error)

    expect(result.type).toBe('server')
  })

  // ❌ unknown
  it('maneja error desconocido', () => {
    const error = {
      response: { status: 999, data: {} },
    }

    const result = handleHttpError(error)

    expect(result.type).toBe('unknown')
  })

})
