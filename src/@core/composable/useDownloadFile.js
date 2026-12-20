// composables/useDownloadFile.js
import { handleHttpError } from '@/utils/handleHttpError'
import { handleErrorByStrategy } from '@core/errors/strategyResolver'
import axios from 'axios'
import { ref } from 'vue'
import { useToast } from 'vue-toastification'

const toast = useToast()

export const useDownloadFile = () => {

  const loading = ref(false)
  const error = ref(null)
  const toast = useToast()

  const downloadFile = async ({
    url,
    method = 'POST',
    data = null,
    fileName = 'archivo.txt',
    headers = {},
  }) => {
    loading.value = true
    error.value = null

    try {
      const response = await axios({
        url,
        method,
        data,
        headers: {
          'Content-Type': 'multipart/form-data',
          ...headers,
        },
        responseType: 'blob',
      })

      // Nombre dinámico
      const contentDisposition = response.headers['content-disposition']
      if (contentDisposition) {
        const match = contentDisposition.match(/filename="(.+)"/)
        if (match && match.length === 2) {
          fileName = match[1]
        }
      }
      toast.info('Preparando descarga...')

      const blob = new Blob([response.data])
      const downloadUrl = window.URL.createObjectURL(blob)

      const link = document.createElement('a')

      link.href = downloadUrl
      link.download = fileName

      document.body.appendChild(link)
      link.click()
      
      link.remove()
      window.URL.revokeObjectURL(downloadUrl)
      setTimeout(() => {
        toast.success(`Archivo "${fileName}" listo para guardarse`)
      }, 1000)

      //toast.success(`Archivo "${fileName}" descargado correctamente`)

    } catch (err) {
      console.error('Download error:', err)

      const parsedError = handleHttpError(err)

      handleErrorByStrategy(parsedError, { toast })
    } finally {
      loading.value = false
    }
  }

  return {
    downloadFile,
    loading,
    error,
  }
}
