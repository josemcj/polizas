<script setup>
// Conserva el acceso desde el menú y los enlaces a /accounting/create.
definePage({
  meta: { public: true },
  redirect: { name: 'accounting-journal-entries', query: { agregar: '1' } },
})
</script>

<template>
  <span />
</template>
