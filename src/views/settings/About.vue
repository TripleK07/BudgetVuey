<script setup>
const props = defineProps({
  isDialogVisible: {
    type: Boolean,
    required: true,
  },
})

const emit = defineEmits([
  'update:isDialogVisible',
])

function close() {
  emit('update:isDialogVisible', false)
}
</script>

<template>
  <VDialog :model-value="props.isDialogVisible" fullscreen :scrim="false" transition="dialog-bottom-transition" @update:model-value="emit('update:isDialogVisible', $event)">
    <VCard>
      <div>
        <VToolbar color="primary">
          <VBtn icon variant="plain" @click="close">
            <VIcon color="white" icon="tabler-x" style="font-size: 2rem;" />
          </VBtn>

          <VToolbarTitle>About</VToolbarTitle>
        </VToolbar>
        <div class="about-content">
          <p>
            This application was created for personal use as part of my ongoing learning journey and is intended to
            contribute to the community. It serves as a practical tool to help users manage their finances more
            effectively. The goal is to provide an easy-to-use platform for tracking income, expenses, and overall
            financial health, enabling users to make informed decisions about their money.
          </p>
          <p>
            The app was developed with a focus on simplicity and efficiency, ensuring that anyone, regardless of their
            experience with financial tools, can use it easily. I hope this app proves valuable in helping you better
            understand and manage your finances.
          </p>
          <p>
            As this project is still evolving, I plan to continue improving and adding new features based on user
            feedback. Your support and contributions are welcome, and I encourage you to share any suggestions for
            further development.
          </p>
        </div>
      </div>
    </VCard>
  </VDialog>
</template>

<style lang="css" scoped>
.about-content {
  margin: 15px;
}
</style>
