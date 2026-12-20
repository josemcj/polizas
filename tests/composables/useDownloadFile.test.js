// tests/useDownloadFile.test.js

import { describe, it, expect, vi, beforeEach } from 'vitest'

// 🔥 IMPORTANTE: hoisted
const mockToast = vi.hoisted(() => ({
  success: vi.fn(),
  error: vi.fn(),
  warning: vi.fn(),
}))

vi.mock('vue-toastification', () => ({
  useToast: () => mockToast,
}))

vi.mock('axios')

import axios from 'axios'
import { useDownloadFile } from '@/@core/composable/useDownloadFile'

describe('useDownloadFile', () => {

  let linkClickMock

  beforeEach(() => {
    vi.clearAllMocks()

    // Mock DOM
    linkClickMock = vi.fn()

    document.createElement = vi.fn(() => ({
      click: linkClickMock,
      set href(value) {},
      set download(value) {},
    }))

    document.body.appendChild = vi.fn()

    window.URL.createObjectURL = vi.fn(() => 'blob:url')
    window.URL.revokeObjectURL = vi.fn()
  })

  // ✅ SUCCESS
  it('descarga archivo correctamente', async () => {

    const fakeBlob = new Blob(['test'], { type: 'text/plain' })

    axios.mockResolvedValue({
      data: fakeBlob,
      headers: {
        'content-disposition': 'attachment; filename="test.txt"',
      },
    })

    const { downloadFile, loading } = useDownloadFile()

    await downloadFile({ url: '/test' })

    expect(linkClickMock).toHaveBeenCalled()
    expect(mockToast.success).toHaveBeenCalled()
    expect(loading.value).toBe(false)
  })

  // ❌ 401 Unauthorized
  it('maneja error 401', async () => {

    axios.mockRejectedValue({
      response: { status: 401, data: {} },
    })

    const { downloadFile } = useDownloadFile()

    await downloadFile({ url: '/test' })

    expect(mockToast.error).toHaveBeenCalledWith(
      expect.stringContaining('Sesión'),
    )
  })

  // ❌ 422 Validation
  it('maneja error 422', async () => {

    axios.mockRejectedValue({
      response: {
        status: 422,
        data: { errors: { name: ['Required'] } },
      },
    })

    const { downloadFile } = useDownloadFile()

    await downloadFile({ url: '/test' })

    expect(mockToast.error).toHaveBeenCalled()
  })

  // ❌ 500 Server
  it('maneja error 500', async () => {

    axios.mockRejectedValue({
      response: { status: 500, data: {} },
    })

    const { downloadFile } = useDownloadFile()

    await downloadFile({ url: '/test' })

    expect(mockToast.error).toHaveBeenCalledWith(
      expect.stringContaining('servidor'),
    )
  })

  // ❌ Network error
  it('maneja error de red', async () => {

    axios.mockRejectedValue({}) // sin response

    const { downloadFile } = useDownloadFile()

    await downloadFile({ url: '/test' })

    expect(mockToast.error).toHaveBeenCalledWith(
      expect.stringContaining('conexión'),
    )
  })

})
