<script setup>
const props = defineProps({
  isDialogVisible: {
    type: Boolean,
    required: true,
  },
})

const onChosen = (index) => {
  emit('update:avatar', index)
  emit('update:isDialogVisible', false)
}

const onReset = () => {
  emit('update:isDialogVisible', false)
}

const emit = defineEmits([
  'update:isDialogVisible',
  'update:avatar',
])
</script>

<template>
  <VDialog :width="$vuetify.display.smAndDown ? 'auto' : 900" :model-value="props.isDialogVisible"
    @update:model-value="onReset">
    <!-- 👉 Dialog close btn -->
    <DialogCloseBtn @click="onReset" />

    <VCard class="pa-sm-8 pa-5">
      <!-- 👉 Title -->
      <VCardItem class="text-center">
        <VCardTitle class="text-h4 mb-3">
          Choose Avatar
        </VCardTitle>
      </VCardItem>

      <VCardText class="mt-6">
        <div class="avatar-container">
          <VAvatar v-for='avatar in 15' :key="avatar" class="avatar-list" size="60" >
            <VImg :src="`/images/avatars/avatar-${avatar}.png`" @click="onChosen(avatar)"/>
          </VAvatar>
        </div>
      </VCardText>
    </VCard>
  </VDialog>
</template>

<style lang="scss">
.avatar-container {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
}

.avatar-list {
  margin: 7px;
  cursor: pointer;
}
</style>
