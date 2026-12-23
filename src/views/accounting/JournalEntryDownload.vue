<script setup>
import { useJournalEntries } from '@/composables/journalEntries/useJournalEntries';
import { ref } from 'vue';

defineProps({
  entry: { type: Object, required: true },
  compact: Boolean,
})

const { download, downloaded, generating, downloadError } = useJournalEntries()
const downloadFormat = ref('PDF')
</script>

<template>
  <VBtnGroup
    divided
    color="primary"
    :variant="compact ? 'text' : 'elevated'"
  >
    <VBtn
      prepend-icon="tabler-download"
      :class="{ 'px-2': compact }"
      :title="'Descargar ' + downloadFormat"
      :aria-label="'Descargar póliza ' + entry.id + ' en ' + downloadFormat"
      :disabled="!!entry.error || generating"
      :loading="generating"
      @click="download(entry, downloadFormat)"
    >
      {{ compact ? downloadFormat : 'Descargar ' + downloadFormat }}
    </VBtn>
    <VMenu location="bottom end">
      <template #activator="{ props }">
        <VBtn
          v-bind="props"
          :disabled="!!entry.error || generating"
          icon="tabler-chevron-down"
          :aria-label="'Elegir formato de descarga para la póliza ' + entry.id"
        />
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
  <VSnackbar
    v-if="downloadError"
    v-model="downloadError"
    color="error"
  >
    No se pudo generar el PDF. Inténtalo de nuevo.
  </VSnackbar>
  <VSnackbar
    v-if="downloaded"
    v-model="downloaded"
  >
    Descarga de póliza iniciada.
  </VSnackbar>
</template>
