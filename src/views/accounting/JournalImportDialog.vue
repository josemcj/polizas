<script setup>
import { formatCurrency } from '@/utils/journalEntries';
import { validateJournalImport } from '@/utils/validateJournalImport';

const props = defineProps({
  entries: { type: Array, required: true }
})

const emit = defineEmits(['confirm', 'close'])

const text = ref('')
const errors = ref([])
const preview = ref([])
const reading = ref(false)
const result = ref(null)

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

async function review() {
  const validation = validateJournalImport(text.value, props.entries)

  errors.value = validation.errors
  preview.value = validation.preview
  await nextTick()
  result.value?.focus()
}
</script>

<template>
  <VDialog
    model-value
    max-width="720"
    scrollable
    aria-labelledby="import-heading"
    @update:model-value="emit('close')"
  >
    <VCard>
      <VCardTitle id="import-heading" class="d-flex justify-space-between align-center">
        {{ preview.length ? 'Vista previa' : 'Agregar póliza' }}
        <VBtn icon="tabler-x" variant="text" size="small" aria-label="Cerrar" @click="emit('close')" />
      </VCardTitle>
      <VDivider />
      <VCardText>
        <div ref="result" tabindex="-1">
          <VAlert v-if="errors.length" type="error" variant="tonal" class="mb-4" role="alert">
            <strong>Corrige los datos antes de continuar</strong>
            <ul class="ps-4">
              <li v-for="(message, index) in errors" :key="index">{{ message }}</li>
            </ul>
          </VAlert>

          <template v-if="!preview.length">
            <p>Selecciona un archivo .json o pega su contenido. Puedes editarlo antes de confirmar.</p>
            <VFileInput
              label="Archivo JSON"
              accept=".json,application/json"
              prepend-icon=""
              prepend-inner-icon="tabler-file-upload"
              :disabled="reading"
              :loading="reading"
              hide-details
              class="mb-5"
              @update:model-value="loadFile"
            />
            <VTextarea
              v-model="text"
              label="Contenido JSON"
              placeholder='{"webhook_sales_report": [...]}'
              :disabled="reading"
              :spellcheck="false"
              rows="9"
              hide-details
              @update:model-value="resetReview"
            />
          </template>
          <template v-else>
            <p>Verifica los datos. Las pólizas se conservarán hasta que recargues la página.</p>
            <VCard v-for="row in preview" :key="row.id" variant="outlined" class="mb-3">
              <VCardText>
                <h3 class="text-h6">#{{ row.id }} · {{ row.payload.estacion }} ({{ row.station_number }})</h3>
                <p>{{ row.payload.empresa }} · {{ row.date }}</p>
                <div class="d-flex flex-wrap gap-4 mb-3">
                  <div>Cargos <strong>{{ formatCurrency(row.cargo) }}</strong></div>
                  <div>Abonos <strong>{{ formatCurrency(row.abono) }}</strong></div>
                </div>
                <VAlert v-if="row.difference || row.cargo !== row.abono" type="warning" variant="tonal">
                  No cuadra. Diferencia del corte {{ formatCurrency(row.difference) }}. Puedes agregarla.
                </VAlert>
                <VChip v-else color="success">Cuadrada</VChip>
              </VCardText>
            </VCard>
          </template>
        </div>
      </VCardText>
      <VDivider />
      <VCardActions class="flex-wrap justify-end pa-4">
        <template v-if="preview.length">
          <VBtn variant="text" @click="resetReview">Editar JSON</VBtn>
          <VBtn variant="flat" class="text-none" color="primary" @click="emit('confirm', preview)">
            Confirmar y agregar ({{ preview.length }})
          </VBtn>
        </template>
        <template v-else>
          <VBtn variant="text" @click="emit('close')">Cancelar</VBtn>
          <VBtn variant="flat" class="text-none" color="primary" :loading="reading" @click="review">Validar y revisar</VBtn>
        </template>
      </VCardActions>
    </VCard>
  </VDialog>
</template>

<style scoped>
li {
  overflow-wrap: anywhere;
}

:deep(textarea) {
  font-family: monospace;
  font-size: 0.875rem;
}
</style>
