<script setup>
defineProps({
  title: { type: String, required: true },
  label: { type: String, required: true },
  disabled: Boolean,
})
defineEmits(['add'])
</script>

<template>
  <div class="page-title">
    <h1>{{ title }}</h1>
    <VBtn
      icon="tabler-plus"
      color="primary"
      size="44"
      :aria-label="label"
      :title="label"
      :disabled="disabled"
      @click="$emit('add')"
    />
  </div>
</template>

<style scoped>
.page-title {
  flex-wrap: nowrap;
}
h1 {
  min-width: 0;
  overflow-wrap: anywhere;
}
.v-btn {
  flex-shrink: 0;
}
</style>
