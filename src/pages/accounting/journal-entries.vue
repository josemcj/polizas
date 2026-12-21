<script setup>
import { useJournalEntries } from '@/composables/useJournalEntries'
import { formatCurrency } from '@/utils/journalEntries'

definePage({ meta: { public: true } })

const { entries, download, downloaded } = useJournalEntries()
const search = ref('')

const filtered = computed(() => {
  const query = (search.value ?? "").trim().toLowerCase()

  return entries.value.filter(row => [row.id, row.station_number, row.payload?.estacion]
    .some(value => String(value ?? '').toLowerCase().includes(query)))
})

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
              <VBtn variant="text" :disabled="!!row.error" :aria-label="'Ver póliza ' + row.id" :to="row.error ? undefined : { name: 'accounting-journal-entry-id', params: { id: row.id } }">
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
