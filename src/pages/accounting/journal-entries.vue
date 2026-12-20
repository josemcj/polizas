<script setup>
import initial from '@/data/initialData.json'
import { entryCsv, formatCurrency, toEntry } from '@/utils/journalEntries'

definePage({ meta: { public: true } })

const entries = ref(initial.webhook_sales_report.map(toEntry))
const search = ref('')
const selected = ref(null)
const downloaded = ref(false)

const filtered = computed(() => {
  const query = (search.value ?? "").trim().toLowerCase()

  return entries.value.filter(row => [row.id, row.station_number, row.payload?.estacion]
    .some(value => String(value ?? '').toLowerCase().includes(query)))
})

function download(row) {
  const file = new Blob(['\uFEFF', entryCsv(row)], { type: 'text/csv;charset=utf-8' })
  const link = document.createElement('a')

  link.href = URL.createObjectURL(file)
  link.download = `poliza-${row.station_number}-${row.date_report}.csv`
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  downloaded.value = true
}
</script>

<template>
  <VCard>
    <VCardText class="d-flex flex-wrap align-center justify-space-between gap-4">
      <h1 class="text-h4">Pólizas contables</h1>

      <VTextField
        v-model="search"
        label="Buscar por ID o estación"
        prepend-inner-icon="tabler-search"
        style="max-inline-size: 340px;"
        clearable
        hide-details
        @click:clear="search = ''"
      />
    </VCardText>

    <VTable class="entries">
      <thead>
        <tr>
          <th v-for="label in ['ID', 'Estación', 'Reporte', 'Estatus', 'Intentos', 'Creación', 'Actualización', 'Acciones']" :key="label" scope="col">
            {{ label }}
          </th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="row in filtered" :key="row.id">
          <td data-label="ID">{{ row.id }}</td>
          <td data-label="Estación">
            <div>
              <strong>{{ row.payload?.estacion }}</strong>
              <div>{{ row.station_number }}</div>
            </div>
          </td>
          <td data-label="Reporte">{{ row.date }}</td>
          <td data-label="Estatus">
            <div class="py-3">
              <VChip :color="row.error ? 'error' : 'success'" size="small">
                {{ row.error ? row.process_status : 'Procesado' }}
              </VChip>
              <div v-if="row.error" class="text-error">{{ row.error }}</div>
              <div v-else class="text-caption">
                {{ row.difference ? 'No cuadra · ' + formatCurrency(row.difference) : 'Cuadrada' }}
              </div>
            </div>
          </td>
          <td data-label="Intentos">{{ row.attempts }}</td>
          <td data-label="Creación">{{ row.created }}</td>
          <td data-label="Actualización">{{ row.updated }}</td>
          <td data-label="Acciones">
            <div class="d-flex">
              <VBtn variant="text" :disabled="!!row.error" :aria-label="'Ver póliza ' + row.id" @click="selected = row">
                Ver
              </VBtn>
              <VBtn icon="tabler-download" variant="text" title="Descargar CSV" :aria-label="'Descargar póliza ' + row.id" :disabled="!!row.error" @click="download(row)" />
            </div>
          </td>
        </tr>
      </tbody>
    </VTable>
    <VCardText v-if="!filtered.length" role="status">
      {{ entries.length ? 'No hay coincidencias para esta búsqueda.' : 'No hay pólizas registradas.' }}
    </VCardText>
  </VCard>

  <VDialog :model-value="!!selected" max-width="680" @update:model-value="selected = null">
    <VCard v-if="selected">
      <VCardText>
        <h2 class="text-h5">Póliza #{{ selected.id }} · {{ selected.payload.estacion }}</h2>
        <p>{{ selected.payload.empresa }} · {{ selected.date }}</p>
        <VAlert :type="selected.difference ? 'warning' : 'success'" variant="tonal">
          {{ selected.difference ? 'No cuadra. Diferencia del corte ' + formatCurrency(selected.difference) : 'Póliza cuadrada' }}
        </VAlert>
        <VTable>
          <thead><tr><th>Cuenta</th><th>Cargo (MXN)</th><th>Abono (MXN)</th></tr></thead>
          <tbody>
            <tr v-for="movement in selected.movements" :key="movement.account">
              <td>{{ movement.account }}</td>
              <td>{{ formatCurrency(movement.debit) }}</td>
              <td>{{ formatCurrency(movement.credit) }}</td>
            </tr>
            <tr class="font-weight-bold">
              <td>Total</td><td>{{ formatCurrency(selected.cargo) }}</td><td>{{ formatCurrency(selected.abono) }}</td>
            </tr>
          </tbody>
        </VTable>
      </VCardText>
      <VCardActions>
        <VBtn @click="selected = null">Cerrar</VBtn>
        <VBtn @click="download(selected)">Descargar CSV</VBtn>
      </VCardActions>
    </VCard>
  </VDialog>
  <VSnackbar v-model="downloaded">Descarga de póliza iniciada.</VSnackbar>
</template>

<style scoped>
@media (max-width: 960px) {
  .entries thead { display: none; }

  .entries tbody tr {
    display: block;
    border-block-start: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
    padding-block: 12px;
    padding-inline: 0;
  }

  .entries.entries tbody tr td {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border: 0;
    block-size: auto;
    gap: 12px;
    min-block-size: 36px;
    text-align: end;
  }

  .entries td::before {
    content: attr(data-label);
    font-weight: 600;
  }
}
</style>
