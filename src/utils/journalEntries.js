const dateFormat = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium' })
const auditFormat = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'medium' })
const currency = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })

export const formatCurrency = value => currency.format(value)

export function toEntry(report) {
  const row = {
    ...report,
    date: dateFormat.format(new Date(report.date_report + 'T00:00:00')),
    created: auditFormat.format(new Date(report.created_at.replace(' ', 'T'))),
    updated: auditFormat.format(new Date(report.updated_at.replace(' ', 'T'))),
  }

  if (report.message_error || report.process_status !== 'PROCESSED')
    return { ...row, error: report.message_error || 'Reporte sin procesar' }

  try {
    const payload = JSON.parse(report.payload_json)

    console.log(payload)

    const summary = payload.resumenFinanciero
    const fuel = payload.combustibles.totales
    const movements = [
      { account: 'Bancos', debit: summary.depositos, credit: 0 },
      { account: 'Tarjetas por cobrar', debit: summary.tarjetas, credit: 0 },
      { account: 'Clientes', debit: summary.credito, credit: 0 },
      { account: 'Vales', debit: summary.vales, credit: 0 },
      { account: 'Gastos', debit: summary.gastos, credit: 0 },
      { account: 'Ventas de combustibles', debit: 0, credit: fuel.subtotal },
      { account: 'IVA trasladado', debit: 0, credit: fuel.iva },
      { account: 'IEPS', debit: 0, credit: fuel.ieps },
      { account: 'Ventas de productos', debit: 0, credit: payload.productos.totales.total },
    ]

    if (!payload.periodo || !payload.estacion || !Number.isFinite(payload.balance.diferencia)
      || movements.some(({ debit, credit }) => !Number.isFinite(debit) || !Number.isFinite(credit)))
      return { ...row, error: 'El corte está incompleto' }

    const sum = field => {
      const totalCents = movements.reduce((total, movement) => {
        return total + Math.round(movement[field] * 100)
      }, 0)

      return totalCents / 100
    }

    return {
      ...row,
      payload,
      movements,
      cargo: sum('debit'),
      abono: sum('credit'),
      difference: payload.balance.diferencia,
    }
  }
  catch {
    return { ...row, error: 'No se pudo leer el corte de la estación' }
  }
}

export function entryCsv(entry) {
  const { payload, movements, cargo, abono } = entry

  const rows = [
    ['Póliza', entry.id],
    ['Empresa', payload.empresa],
    ['Estación', payload.estacion, entry.station_number, payload.codigoEstacion],
    ['Reporte', entry.date_report, payload.tipoDocumento],
    ['Periodo', payload.periodo.fechaInicio, payload.periodo.fechaFin],
    ['Generación', payload.fechaGeneracion],
    [],
    ['Cuenta', 'Cargo (MXN)', 'Abono (MXN)'],
    ...movements.map(({ account, debit, credit }) => [account, debit.toFixed(2), credit.toFixed(2)]),
    ['Total', cargo.toFixed(2), abono.toFixed(2)],
    ['Diferencia del corte', entry.difference],
  ]

  const quote = value => typeof value === 'number' ? value : '"' + String(value).replace(/^[=+@-]/, "'$&").replaceAll('"', '""') + '"'

  return rows.map(row => row.map(quote).join(',')).join('\r\n')
}
