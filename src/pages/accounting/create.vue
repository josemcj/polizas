<script setup>
const { downloadFile, loading, error } = useDownloadFile()


definePage({
  meta: {
    action: 'read',
    subject: 'AclDemo',
  },
})

const refForm = ref()

const selectedOption = ref({
  station: '',
  segment: '',
})

const filePoliza = ref(null)
const fileConciliacionCredito = ref(null)
const fileTicketsRelation = ref(null)

const {
  data: stationsData,
  execute: fetchUsers,
} = await useApi(createUrl('/apps/gas-stations', {
  query: {
    q: "",
    status: "active",
  },
}))

const items = computed(() => stationsData.value.data)

// Submit handler
/* const handleSubmit = async () => {
  
  const { valid } = await refForm.value.validate()

  if (!valid) return

  try {
    loading.value = true

    const formData = new FormData()

    formData.append('estacion', selectedOption.value.segment)

    if (filePoliza.value)
      formData.append('corteGeneral', filePoliza.value)

    if (fileConciliacionCredito.value)
      formData.append('conciliacionCredito', fileConciliacionCredito.value)

    if (fileTicketsRelation.value)
      formData.append('relacionVales', fileTicketsRelation.value)

    const url = `${import.meta.env.VITE_API_URL}/poliza/generar-poliza-corte/${selectedOption.value.segment}`

    
    const response = await axios.post(url, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      responseType: 'blob',
    })

    const blob = new Blob([response.data])
    const downloadURL = window.URL.createObjectURL(blob)

    const link = document.createElement('a')

    link.href = downloadURL
    link.download = 'archivo.txt'
    link.click()

    window.URL.revokeObjectURL(downloadURL)

    console.log('SUCCESS', response.data)

  } catch (error) {
    console.error('ERROR', error)
  } finally {
    refForm.value.reset()
    loading.value = false
  }
} */

const handleSubmit = async () => {
  const { valid } = await refForm.value.validate()

  if (!valid) return

  const formData = new FormData()

  formData.append('estacion', selectedOption.value.segment)

  if (filePoliza.value)
    formData.append('corteGeneral', filePoliza.value)

  if (fileConciliacionCredito.value)
    formData.append('conciliacionCredito', fileConciliacionCredito.value)

  if (fileTicketsRelation.value)
    formData.append('relacionVales', fileTicketsRelation.value)

  await downloadFile({
    url: `${import.meta.env.VITE_API_URL}/poliza/generar-poliza-corte/${selectedOption.value.segment}`,
    data: formData,
    fileName: `poliza-${selectedOption.value.station}.txt`,
  })
}
</script>

<template>
  <VForm
    ref="refForm"
    @submit.prevent="handleSubmit"
  >
    <VRow>
      <VCol
        cols="12"
        xs="12"
        md="6"
        lg="6"
      >
        <VCard title="Agregar poliza">
          <AppSelect
            v-model="selectedOption"
            :hint="`${selectedOption.station} (segmento: ${selectedOption.segment})`"
            :items="items"
            item-title="station"
            item-value="segment"
            :rules="[requiredValidator]"
            label="Estación"
            persistent-hint
            return-object
            single-line
            placeholder="Selecciona estación..."
            class="pa-4"
          />
          <VFileInput
            v-model="filePoliza"
            :rules="[requiredValidator, excelValidator]"
            accept=".xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            label="Corte General"
            prepend-icon="tabler-paperclip"
            class="pa-4"
            show-size
          />
          <VFileInput
            v-model="fileConciliacionCredito"
            :rules="[excelValidator]"
            label="Conciliación de Credito"
            accept=".xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            class="pa-4"
            show-size
          />
          <VFileInput
            v-model="fileTicketsRelation"
            :rules="[excelValidator]"
            label="Relacion de Vales"
            accept=".xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            class="pa-4"
            show-size
          />
          <VCol cols="12">
            <VBtn
              type="submit"
              :disabled="loading"
              @click="refForm?.validate()"
            >
              <span v-if="loading">Procesando...</span>
              <span v-else>Subir Poliza</span>
            </VBtn>
          </VCol>
        </VCard>
      </VCol>
    </VRow>
  </VForm>
</template>
