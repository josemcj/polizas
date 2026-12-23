import { jsPDF } from 'jspdf'
import { autoTable } from 'jspdf-autotable'
import { formatCurrency as money } from './journalEntries'

const navy = '#19334D'
const teal = '#006D69'
const muted = '#50667B'
const decimal = new Intl.NumberFormat('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const dateTime = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' })
const date = value => dateTime.format(new Date(value)).replace(/[\u202f\u00a0]/g, ' ')
const number = value => decimal.format(value)

export function entryPdf(entry) {
  const doc = new jsPDF({ unit: 'pt', format: 'letter', compress: true })
  const { payload, id, movements, cargo, abono, difference } = entry
  const { combustibles, credito, productos, vales, ajustes } = payload
  const balance = Math.round((abono - cargo) * 100) / 100
  const warning = balance || difference
  const margin = { left: 32, right: 32, top: 62, bottom: 48 }
  let y = margin.top

  doc.setProperties({ title: `Póliza #${id} · ${payload.estacion}`, author: payload.empresa })

  function text(value, x, top, size, color = navy, weight = 'normal', align = 'left') {
    doc.setFont('helvetica', weight).setFontSize(size).setTextColor(color)
    doc.text(String(value), x, top, { align })
  }

  function table(title, labels, rows, total, { left = 1, size = 9, empty } = {}) {
    const heading = { content: title, colSpan: labels.length, styles: {
      fillColor: false, textColor: teal, fontSize: 12, cellPadding: { top: 4, bottom: 7 }, halign: 'left',
    } }

    autoTable(doc, {
      startY: y,
      margin,
      pageBreak: 'avoid',
      rowPageBreak: 'avoid',
      head: rows.length ? [[heading], labels] : [[heading]],
      body: rows.length ? rows : [[{ content: empty, colSpan: labels.length }]],
      foot: rows.length && total ? [total] : [],
      showFoot: 'lastPage',
      styles: { fontSize: size, textColor: navy, cellPadding: 4, valign: 'middle' },
      headStyles: { fillColor: navy, textColor: '#FFFFFF' },
      alternateRowStyles: { fillColor: '#F4F7FA' },
      footStyles: { fillColor: '#DEF1EF', textColor: teal },
      didParseCell({ column, cell }) {
        if (column.index >= left)
          cell.styles.halign = 'right'
      },
    })
    y = doc.lastAutoTable.finalY + 16
  }

  text(`Póliza #${id} · ${payload.estacion}`, 32, 83, 21, navy, 'bold')
  text(payload.empresa, 32, 102, 10, muted)
  text(warning ? 'No cuadra' : 'Cuadrada', 580, 83, 12, warning ? '#A44A06' : teal, 'bold', 'right')

  const fields = [
    ['Número de estación', payload.numeroEstacion],
    ['Código', payload.codigoEstacion],
    ['Documento', payload.tipoDocumento.replaceAll('_', ' ')],
    ['Inicio del periodo', date(payload.periodo.fechaInicio)],
    ['Fin del periodo', date(payload.periodo.fechaFin)],
    ['Generación', date(payload.fechaGeneracion)],
  ]

  fields.forEach(([label, value], i) => {
    const x = 32 + i % 3 * 184
    const top = 130 + Math.floor(i / 3) * 38

    text(label, x, top, 9, muted)
    text(value, x, top + 14, 10, navy, 'bold')
  })

  doc.setFillColor(navy).roundedRect(32, 201, 548, 58, 4, 4, 'F')

  const totals = [['Cargos', cargo], ['Abonos', abono], ['Diferencia del corte', difference]]

  totals.forEach(([label, amount], i) => {
    text(label, 46 + i * 181, 221, 9, '#C5D9E9')
    text(money(amount), 46 + i * 181, 245, 16, '#FFFFFF', 'bold')
  })
  y = 277
  if (balance !== difference) {
    text(`Abonos menos cargos da ${money(balance)}. El corte reporta ${money(difference)}.`, 32, y, 10, '#A44A06')
    y += 14
  }

  table('Movimientos contables', ['Cuenta', 'Cargo (MXN)', 'Abono (MXN)'],
    movements.map(m => [m.account, money(m.debit), money(m.credit)]),
    ['Total', money(cargo), money(abono)])

  table('Productos', ['Producto', 'Unidades', 'Total'],
    productos.detalle.map(p => [p.producto, p.unidades, money(p.total)]),
    ['Total', productos.totales.unidades, money(productos.totales.total)], { empty: 'Sin productos registrados.' })

  table('Vales', ['Tipo', 'Tarjeta', 'Isla', 'Corte', 'Fecha', 'Importe'],
    vales.detalle.map(v => [v.tipo, `${v.tarjeta} (${v.codigoTarjeta})`, v.numeroIsla, v.numeroCorte, date(v.fechaCorte), money(v.importe)]),
    [{ content: 'Total', colSpan: 5 }, money(vales.totales.importe)], { left: 5, empty: 'Sin vales registrados.' })


  const fuelValues = f => [number(f.litros),
    f === combustibles.totales ? '—' : money(f.precio),
    money(f.subtotal),
    money(f.iva),
    money(f.ieps),
    money(f.total),
    number(f.jarreo),
    number(f.consignacion)]

  table('Combustibles', ['Producto', 'Pago', 'Litros', 'Precio', 'Subtotal', 'IVA', 'IEPS', 'Total', 'Jarreo', 'Consignación'],
    combustibles.detalle.map(f => [f.producto, f.tipopago, ...fuelValues(f)]),
    [{ content: 'Total del corte', colSpan: 2 }, ...fuelValues(combustibles.totales)],
    { size: 8, left: 2, empty: 'Sin ventas de combustible.' })

  table('Ajustes', ['Jarreo', 'Consignación'],
    [[`${number(ajustes.jarreosPor)} %`, `${number(ajustes.consignacionPor)} %`]], null, { left: 2 })

  table('Crédito por cliente', ['Clientes', 'Total a crédito'],
    credito.clientes.length ? [[credito.clientes.length, money(credito.totales.total)]] : [],
    null, { empty: 'Sin ventas a crédito.' })

  const creditValues = p => [number(p.cantidad), money(p.iva), money(p.ieps), money(p.total)]

  for (const client of credito.clientes) {
    table(`${client.nombreCliente} (#${client.numeroCliente})`, ['Producto', 'Cantidad', 'IVA', 'IEPS', 'Total'],
      client.productos.map(p => [`${p.descripcion} (${p.codigoProducto})`, ...creditValues(p)]),
      ['Total', ...creditValues(client.totales)])
  }

  const pages = doc.getNumberOfPages()
  for (let page = 1; page <= pages; page++) {
    doc.setPage(page)
    doc.setFillColor(teal).rect(32, 26, 4, 13, 'F')
    text('CONTABILIDAD   /   PÓLIZA CONTABLE', 44, 36, 9, teal, 'bold')
    text(`#${id}   /   ${payload.estacion}`, 580, 36, 9, muted, 'bold', 'right')
    doc.setDrawColor('#D0DCE5').line(32, 48, 580, 48).line(32, 752, 580, 752)
    text('Importes en pesos mexicanos (MXN)', 32, 770, 9, muted)
    text(`Página ${page} de ${pages}`, 580, 770, 9, muted, 'bold', 'right')
  }

  return doc.output('blob')
}
