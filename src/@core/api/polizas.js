import http from './http'

export const createPoliza = data => http.post(`/polizas/generar-poliza-corte/${data.segment}`, data, {
  headers: {
    'Content-Type': 'multipart/form-data',
  },
})
export const getPolizas = () => http.get('/polizas')
export const getPolizaById = id => http.get(`/polizas/${id}`)
