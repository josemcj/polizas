import { toEntry } from '@/utils/journalEntries/journalEntries'
import { ref, toValue, watch } from 'vue'

const isText = value => typeof value === 'string' && value.trim().length > 0
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const stationKey = row => String(row.station_number).trim().toUpperCase() + '/' + row.date_report
const tolerance = 0.02

function validDate(value, withTime = false) {
  const pattern = withTime ? /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}$/ : /^\d{4}-\d{2}-\d{2}$/
  if (!isText(value) || !pattern.test(value)) return false

  const iso = withTime ? value.replace(' ', 'T') : value + 'T00:00:00'
  const date = new Date(iso + 'Z')

  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 19) === iso
}

function validatePayload(payload, report, errors) {
  if (!isObject(payload)) {
    errors.push('payload_json debe contener un objeto.')
    return
  }

  function fields(object, path, keys, check = Number.isFinite) {
    for (const key of keys) {
      if (!check(object?.[key]))
        errors.push(`${path}.${key} falta o tiene un valor inválido.`)
    }
  }

  function checkTotals(section, path, keys, detail = 'detalle', nested = false) {
    const rows = section?.[detail]

    if (!Array.isArray(rows)) {
      errors.push(`${path}.${detail} debe ser una lista.`)
      return []
    }

    fields(section.totales, path + '.totales', keys)
    const values = nested ? rows.map(row => row?.totales) : rows

    if (!nested)
      rows.forEach((row, index) => fields(row, `${path}.${detail}[${index}]`, keys))

    for (const key of keys) {
      const total = section.totales?.[key]
      const sum = values.reduce((acc, item) => acc + item?.[key], 0)
      const allowed = key === 'unidades' ? 0 : tolerance

      if (Number.isFinite(total) && Number.isFinite(sum) && Math.abs(total - sum) > allowed + 1e-8)
        errors.push(`${path}.totales.${key} indica ${total}, pero el detalle suma ${sum.toFixed(2)}.`)
    }

    return rows
  }

  fields(payload, 'payload_json', ['empresa', 'estacion', 'codigoEstacion', 'numeroEstacion', 'tipoDocumento'], isText)
  if (report.station_number && payload.numeroEstacion !== report.station_number)
    errors.push('numeroEstacion no coincide con station_number.')

  fields(payload, 'payload_json', ['fechaGeneracion'], value => validDate(value, true))
  fields(payload.periodo, 'periodo', ['fechaInicio', 'fechaFin'], value => validDate(value, true))
  fields(payload.balance, 'balance', ['ingresos', 'egresos', 'diferencia'])
  fields(payload.ajustes, 'ajustes', ['jarreosPor', 'consignacionPor'])
  fields(payload.resumenFinanciero, 'resumenFinanciero', ['depositos', 'tarjetas', 'credito', 'vales', 'gastos', 'ventas', 'servicios', 'valesPropios'])

  const fuels = checkTotals(payload.combustibles, 'combustibles', ['litros', 'subtotal', 'iva', 'ieps', 'total', 'jarreo', 'consignacion'])

  fuels.forEach((fuel, index) => {
    const path = `combustibles.detalle[${index}]`

    fields(fuel, path, ['producto', 'tipopago'], isText)
    fields(fuel, path, ['precio'])
  })

  const products = checkTotals(payload.productos, 'productos', ['total', 'unidades'])

  products.forEach((item, index) => fields(item, `productos.detalle[${index}]`, ['producto'], isText))

  const vouchers = checkTotals(payload.vales, 'vales', ['importe'])

  vouchers.forEach((item, index) => {
    const path = `vales.detalle[${index}]`

    fields(item, path, ['fechaCorte'], value => validDate(value, true))
    fields(item, path, ['tipo', 'tarjeta', 'codigoTarjeta'], isText)
    fields(item, path, ['numeroIsla', 'numeroCorte'])
  })

  const creditKeys = ['cantidad', 'iva', 'ieps', 'total']
  const clients = checkTotals(payload.credito, 'credito', creditKeys, 'clientes', true)

  clients.forEach((client, index) => {
    const path = `credito.clientes[${index}]`

    fields(client, path, ['nombreCliente'], isText)
    fields(client, path, ['numeroCliente'])
    const items = checkTotals(client, path, creditKeys, 'productos')

    items.forEach((item, i) => fields(item, `${path}.productos[${i}]`, ['descripcion', 'codigoProducto'], isText))
  })
}

function validateReport(row, ids, stations) {
  if (!isObject(row)) return ['Se esperaba un objeto.']

  const errors = []

  if (!Number.isSafeInteger(row.id)) errors.push('id debe ser un número entero.')
  else if (ids.has(row.id)) errors.push(`El id ${row.id} ya existe.`)
  else ids.add(row.id)

  if (!isText(row.station_number)) errors.push('Falta station_number o no es texto.')
  if (!validDate(row.date_report)) errors.push('date_report debe ser una fecha válida (AAAA-MM-DD).')

  if (isText(row.station_number) && validDate(row.date_report)) {
    const key = stationKey(row)
    if (stations.has(key)) errors.push(`Ya existe un reporte de ${row.station_number} para ${row.date_report}.`)
    stations.add(key)
  }

  if (row.process_status !== 'PROCESSED') errors.push('process_status debe ser PROCESSED.')
  if (!Number.isInteger(row.attempts) || row.attempts < 0) errors.push('attempts debe ser un entero no negativo.')
  if (row.message_error !== null) errors.push('message_error debe ser null para un reporte procesado.')

  for (const field of ['created_at', 'updated_at']) {
    if (!validDate(row[field], true)) errors.push(`${field} requiere una fecha y hora válidas.`)
  }

  if (!isText(row.payload_json)) {
    errors.push('payload_json debe ser texto JSON.')
  }
  else {
    let payload

    try {
      payload = JSON.parse(row.payload_json)
    }
    catch {
      errors.push('payload_json contiene JSON incompleto o inválido.')
      return errors
    }

    validatePayload(payload, row, errors)
  }

  return errors
}

function validateJournalImport(text, existing) {
  const errors = []
  let data

  if (!text.trim()) return { errors: ['Pega un JSON o selecciona un archivo.'], preview: [] }

  try {
    data = JSON.parse(text)
  }
  catch (error) {
    const line = error.message.match(/line (\d+)/)?.[1]
    return { errors: [line ? `JSON inválido en la línea ${line}.` : 'El texto no contiene JSON válido.'], preview: [] }
  }

  const reports = data?.webhook_sales_report
  if (!Array.isArray(reports) || !reports.length)
    return { errors: ['webhook_sales_report debe contener al menos un registro.'], preview: [] }

  const ids = new Set(existing.map(row => row.id))
  const stations = new Set(existing.map(stationKey))

  reports.forEach((row, index) => {
    const label = Number.isSafeInteger(row?.id) ? `Registro ${index + 1} (ID ${row.id})` : `Registro ${index + 1}`

    for (const error of validateReport(row, ids, stations)) {
      errors.push(`${label} · ${error}`)
    }
  })

  return { errors, preview: errors.length ? [] : reports.map(toEntry) }
}

export function useJournalImport(existingEntries) {
  const text = ref('')
  const errors = ref([])
  const preview = ref([])
  const reading = ref(false)

  watch(text, resetReview, { flush: 'sync' })

  function resetReview() {
    errors.value = []
    preview.value = []
  }

  async function loadFile(value) {
    const file = Array.isArray(value) ? value[0] : value

    resetReview()

    if (!file) return

    if (!/\.json$/i.test(file.name)) {
      errors.value = ['Selecciona un archivo con extensión .json.']
      return
    }

    reading.value = true
    try {
      text.value = await file.text()
    }
    catch {
      errors.value = ['No se pudo leer el archivo. Puedes pegar el JSON directamente.']
      return
    }
    finally {
      reading.value = false
    }

    review()
  }

  function review() {
    const validation = validateJournalImport(text.value, toValue(existingEntries))

    errors.value = validation.errors
    preview.value = validation.preview
  }

  return { text, errors, preview, reading, loadFile, review, resetReview }
}
