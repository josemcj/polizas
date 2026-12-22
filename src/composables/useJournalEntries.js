import initial from '@/data/initialData.json'
import { entryCsv, toEntry } from '@/utils/journalEntries'
import { ref } from 'vue'

const entries = ref(initial.webhook_sales_report.map(toEntry))

export function useJournalEntries() {
  const downloaded = ref(false)

  function download(row) {
    const file = new Blob(['\uFEFF', entryCsv(row)], { type: 'text/csv;charset=utf-8' })
    const link = document.createElement('a')

    link.href = URL.createObjectURL(file)
    link.download = `poliza-${row.station_number}-${row.date_report}.csv`
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
    downloaded.value = true
  }

  return { entries, download, downloaded }
}
