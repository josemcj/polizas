import { describe, it, expect, vi } from 'vitest'
import { errorStrategies } from '@/@core/errors/errorStrategies'

describe('errorStrategies', () => {

  const mockToast = {
    success: vi.fn(),
    error: vi.fn(),
    warning: vi.fn(),
  }

  it('network strategy muestra error de conexión', () => {
    errorStrategies.network({ toast: mockToast })

    expect(mockToast.error).toHaveBeenCalledWith(
      expect.stringContaining('conexión'),
    )
  })

  it('unauthorized strategy muestra sesión expirada', () => {
    errorStrategies.unauthorized({ toast: mockToast })

    expect(mockToast.error).toHaveBeenCalledWith(
      expect.stringContaining('Sesión'),
    )
  })

  it('forbidden strategy muestra warning', () => {
    errorStrategies.forbidden({ toast: mockToast })

    expect(mockToast.warning).toHaveBeenCalled()
  })

  it('validation strategy muestra error y logs', () => {
    const consoleSpy = vi.spyOn(console, 'log')

    errorStrategies.validation({
      toast: mockToast,
      error: { errors: { name: ['Required'] } },
    })

    expect(mockToast.error).toHaveBeenCalled()
    expect(consoleSpy).toHaveBeenCalled()

    consoleSpy.mockRestore()
  })

  it('server strategy muestra error servidor', () => {
    errorStrategies.server({ toast: mockToast })

    expect(mockToast.error).toHaveBeenCalledWith(
      expect.stringContaining('servidor'),
    )
  })

  it('default strategy usa mensaje dinámico', () => {
    errorStrategies.default({
      toast: mockToast,
      error: { message: 'Error custom' },
    })

    expect(mockToast.error).toHaveBeenCalledWith(
      expect.stringContaining('Error custom'),
    )
  })

})
