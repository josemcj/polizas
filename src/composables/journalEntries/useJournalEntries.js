import initial from '@/data/initialData.json'
import { entryCsv, toEntry } from '@/utils/journalEntries/journalEntries'
import { ref } from 'vue'

const entries = ref(initial.webhook_sales_report.map(toEntry))

export function useJournalEntries() {
  const downloaded = ref(false)

  const generating = ref(false)
  const downloadError = ref(false)

  async function download(row, format = 'CSV') {
    let file

    if (format === 'PDF') {
      if (generating.value)
        return

      generating.value = true
      downloaded.value = false
      downloadError.value = false
      try {
        const { entryPdf } = await import('@/utils/journalEntries/journalEntryPdf')
        file = entryPdf(row)
      }
      catch {
        downloadError.value = true
        return
      }
      finally {
        generating.value = false
      }
    }
    else if (format === 'JSON') {
      const { id, payload, movements, cargo, abono, difference } = row
      const data = { id, payload, movements, cargo, abono, difference }

      file = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' })
    }
    else if (format === 'CSV') {
      file = new Blob(['\uFEFF', entryCsv(row)], { type: 'text/csv;charset=utf-8' })
    }
    else {
      return
    }

    const link = document.createElement('a')

    link.href = URL.createObjectURL(file)
    link.download = `poliza-${row.station_number}-${row.date_report}.${format.toLowerCase()}`
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    downloaded.value = true
  }

  return { entries, download, downloaded, generating, downloadError }
}
