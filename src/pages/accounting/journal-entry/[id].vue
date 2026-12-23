<script setup>
import { useJournalEntries } from '@/composables/journalEntries/useJournalEntries'
import { formatCurrency } from '@/utils/journalEntries'
import JournalEntrySupport from '@/views/accounting/JournalEntrySupport.vue'

definePage({ meta: { public: true, navActiveLink: 'accounting-journal-entries' } })

const route = useRoute()
const { entries, download, downloaded, generating, downloadError } = useJournalEntries()

const downloadFormat = ref('PDF')
const entry = computed(() => entries.value.find(row => String(row.id) === route.params.id))
const payload = computed(() => entry.value?.payload)
const difference = computed(() => Math.round((entry.value.abono - entry.value.cargo) * 100) / 100)
const unbalanced = computed(() => Boolean(entry.value.difference || difference.value))
const dateTime = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' })

const formatDate = value => dateTime.format(new Date(value))
</script>

<template>
  <div class="detail d-flex flex-column gap-5">
    <div class="d-flex flex-wrap align-center justify-space-between gap-2">
      <VBtn variant="text" prepend-icon="tabler-arrow-left" :to="{ name: 'accounting-journal-entries' }">
        Atrás
      </VBtn>
      <div v-if="payload" class="text-end">
        <VBtnGroup divided color="primary">
          <VBtn
            prepend-icon="tabler-download"
            :loading="generating"
            @click="download(entry, downloadFormat)"
          >
            Descargar {{ downloadFormat }}
          </VBtn>
          <VMenu location="bottom end">
            <template #activator="{ props }">
              <VBtn v-bind="props" :disabled="generating" icon="tabler-chevron-down" aria-label="Elegir formato de descarga" />
            </template>
            <VList density="compact">
              <VListItem
                v-for="format in ['PDF', 'JSON', 'CSV']"
                :key="format"
                :active="downloadFormat === format"
                :title="format"
                @click="downloadFormat = format"
              />
            </VList>
          </VMenu>
        </VBtnGroup>
      </div>
    </div>

    <VAlert v-if="!payload" type="error" variant="tonal">
      {{ entry?.error || 'No se encontró la póliza solicitada.' }}
    </VAlert>

    <template v-else>
      <VCard>
        <VCardText>
          <div class="d-flex align-center flex-wrap gap-3 mb-2">
            <h1 class="text-h4">Póliza #{{ entry.id }} · {{ payload.estacion }}</h1>

            <VChip :color="unbalanced ? 'warning' : 'success'" :prepend-icon="unbalanced ? 'tabler-alert-triangle' : 'tabler-check'">
              {{ unbalanced ? 'No cuadra' : 'Cuadrada' }}
            </VChip>
          </div>

          <p>{{ payload.empresa }}</p>

          <dl class="fields">
            <div>
              <dt>Número de estación</dt>
              <dd>{{ payload.numeroEstacion }}</dd>
            </div>
            <div>
              <dt>Código</dt>
              <dd>{{ payload.codigoEstacion }}</dd>
            </div>
            <div>
              <dt>Documento</dt>
              <dd>{{ payload.tipoDocumento.replaceAll('_', ' ') }}</dd>
            </div>
            <div>
              <dt>Inicio del periodo</dt>
              <dd>{{ formatDate(payload.periodo.fechaInicio) }}</dd>
            </div>
            <div>
              <dt>Fin del periodo</dt>
              <dd>{{ formatDate(payload.periodo.fechaFin) }}</dd>
            </div>
            <div>
              <dt>Generación</dt>
              <dd>{{ formatDate(payload.fechaGeneracion) }}</dd>
            </div>
          </dl>
        </VCardText>

        <VDivider />

        <VCardText>
          <dl class="fields">
            <div><dt>Cargos (MXN)</dt><dd class="text-h5">{{ formatCurrency(entry.cargo) }}</dd></div>
            <div><dt>Abonos (MXN)</dt><dd class="text-h5">{{ formatCurrency(entry.abono) }}</dd></div>
            <div><dt>Diferencia del corte</dt><dd class="text-h5">{{ formatCurrency(entry.difference) }}</dd></div>
          </dl>

          <VAlert v-if="difference !== entry.difference" type="info" variant="tonal" class="mt-4">
            Abonos menos cargos da {{ formatCurrency(difference) }}. El corte reporta {{ formatCurrency(entry.difference) }}.
          </VAlert>
        </VCardText>
      </VCard>

      <VCard>
        <h2 class="text-h5 pa-5">Movimientos contables</h2>
        <VTable density="compact">
          <thead>
            <tr><th scope="col">Cuenta</th><th scope="col">Cargo (MXN)</th><th scope="col">Abono (MXN)</th></tr>
          </thead>
          <tbody>
            <tr v-for="movement in entry.movements" :key="movement.account">
              <td>{{ movement.account }}</td>
              <td>{{ formatCurrency(movement.debit) }}</td>
              <td>{{ formatCurrency(movement.credit) }}</td>
            </tr>
          </tbody>
          <tfoot>
            <tr class="font-weight-bold bg-light-primary">
              <th scope="row">Total</th><td>{{ formatCurrency(entry.cargo) }}</td><td>{{ formatCurrency(entry.abono) }}</td>
            </tr>
          </tfoot>
        </VTable>
      </VCard>

      <JournalEntrySupport :key="entry.id" :payload="payload" />
    </template>
    <VSnackbar v-model="downloadError" color="error">No se pudo generar el PDF. Inténtalo de nuevo.</VSnackbar>
    <VSnackbar v-model="downloaded">Descarga de póliza iniciada.</VSnackbar>
  </div>
</template>

<style scoped>
.detail {
  font-variant-numeric: tabular-nums;
  min-inline-size: 0;
}

.fields {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

dt { font-size: 0.8125rem; }

dd {
  font-weight: 500;
  overflow-wrap: anywhere;
}

.detail :deep(.v-table tr > :not(:first-child)) {
  text-align: end;
  white-space: nowrap;
}

@media (max-width: 700px) {
  .fields { grid-template-columns: 1fr; }
  .detail :deep(.v-table tr > *) { padding-inline: 8px; }
}
</style>
