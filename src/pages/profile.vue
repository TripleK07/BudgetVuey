<script setup>
import { updateUserService } from '@/services/UserService'
import { useUserDataStore } from '@/stores/userDataStore'

const user = useUserDataStore().getUserProfile()
const username = ref(user.username ?? '')
const avatar = ref(user.avatar)
const choosingAvatar = ref(false)
const saving = ref(false)
const failed = ref(false)
const saved = ref(false)
const changed = computed(() => username.value.trim() !== (user.username ?? '') || avatar.value !== user.avatar)

function discard() {
  username.value = user.username ?? ''
  avatar.value = user.avatar
  failed.value = false
}

async function save() {
  if (!changed.value || saving.value || !username.value.trim())
    return

  saving.value = true
  failed.value = false
  try {
    const result = await updateUserService({ username: username.value.trim(), avatar: avatar.value })

    if (result?.success) {
      discard()
      saved.value = true
    }
    else {
      failed.value = true
    }
  }
  finally {
    saving.value = false
  }
}
</script>

<template>
  <AccountPage title="Profile">
    <form @submit.prevent="save">
      <button
        type="button" class="avatar-edit" aria-label="Change avatar" aria-haspopup="dialog"
        :disabled="saving" @click="choosingAvatar = true"
      >
        <VAvatar size="88" color="primary" variant="tonal">
          <VImg v-if="avatar" :src="`/images/avatars/${avatar}`" />
          <VIcon v-else icon="tabler-user" />
        </VAvatar>
        <span class="avatar-camera"><VIcon icon="tabler-camera" size="19" /></span>
      </button>
      <VDivider class="my-6" />
      <AppTextField
        v-model="username" label="Display name" autocomplete="nickname"
        required :disabled="saving" hide-details
      />
      <div class="my-5">
        <div class="text-body-2">
          Email
        </div>
        <p>{{ user.email }}</p>
      </div>
      <p v-if="failed" role="alert" class="text-error">
        Couldn’t save your profile. Please try again.
      </p>
      <div class="d-flex justify-end flex-wrap gap-2 mt-6">
        <VBtn v-if="changed" variant="text" :disabled="saving" @click="discard">
          Cancel
        </VBtn>
        <VBtn type="submit" :loading="saving" :disabled="!changed || !username.trim()">
          Save changes
        </VBtn>
      </div>
    </form>
    <AvatarsDialog
      v-if="choosingAvatar" v-model:is-dialog-visible="choosingAvatar"
      @update:avatar="avatar = `avatar-${$event}.png`"
    />
    <AppNotice v-model="saved">
      Profile saved.
    </AppNotice>
  </AccountPage>
</template>

<style scoped>
.avatar-edit {
  position: relative;
  display: block;
  margin-inline: auto;
  border-radius: 50%;
}

.avatar-camera {
  position: absolute;
  inset: auto -4px -2px auto;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: rgb(var(--v-theme-primary));
  color: rgb(var(--v-theme-on-primary));
  border: 3px solid rgb(var(--v-theme-surface));
}

.avatar-edit:hover .avatar-camera {
  transform: scale(1.08);
}
</style>
