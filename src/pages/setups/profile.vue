<script setup>
import { onBeforeMount } from 'vue';
import { updateUserService } from '@/services/UserService'
import { useUserDataStore } from '@/stores/userDataStore'
import { alphaDashValidator } from '@validators'

const userData = ref()
const refForm = ref()
const isVisibleEditDialog = ref()
const respMessage = ref({
    color: 'red',
    msg: null
})
const userDataStore = useUserDataStore()

onBeforeMount(() => {
    userData.value = userDataStore.getUserProfile()
})

const editAvatar = () => {
    isVisibleEditDialog.value = true;
}

const onAvatarChoosen = (newAvatar) => {
    userData.value.avatar = `avatar-${newAvatar}.png`
}

const onSubmit = () => {
    refForm.value?.validate().then(async ({ valid: isValid }) => {
        if (isValid) {
            var response = await updateUserService(userData.value)
            if (response.success) {
                respMessage.value.msg = 'Updated successfully.'
                respMessage.value.color = 'green'
            }
            else {
                respMessage.value.msg = 'Something went wrong! Please try again later.'
                respMessage.value.color = 'red'
            }
        }
    })
}
</script>

<template>
    <VCard title="Profile">
        <VCardTitle>
            <VForm ref="refForm" @submit.prevent="onSubmit">
                <VRow>
                    <VCol>
                        <div style="display: flex; justify-content: center; align-items: center;">
                            <div style="position: relative; display: inline-block;">
                                <VAvatar class="cursor-pointer"
                                    :color="!(userData && userData.avatar) ? 'primary' : undefined"
                                    :variant="!(userData && userData.avatar) ? 'tonal' : undefined" size="180">
                                    <VImg v-if="userData && userData.avatar"
                                        :src="`/images/avatars/${userData.avatar}`" />
                                    <VIcon v-else icon="tabler-user" />
                                </VAvatar>
                                <v-icon class="edit-icon" @click="editAvatar" style="
                                        position: absolute;
                                        right: 10px;
                                        bottom: 5px;
                                        cursor: pointer;
                                        background-color: white;
                                        border-radius: 50%;
                                        padding: 5px;" size="35">
                                    mdi-pencil
                                </v-icon>
                            </div>
                        </div>
                    </VCol>
                    <VCol cols="12">
                        <AppTextField v-model="userData.username" placeholder="Enter username"
                            :rules="[alphaDashValidator]" autofocus />
                    </VCol>
                    <VCol cols="12">
                        <VTextField v-model="userData.email" label="Email" disabled />
                    </VCol>
                </VRow>
                <!-- error message -->
                <div class="d-flex align-center mt-2 mb-4" v-if="respMessage.msg">
                    <p class="text-subtitle-2" :style="{ color: respMessage.color }">{{ respMessage.msg }}</p>
                </div>

                <!-- 👉 Actions button -->
                <div class="d-flex align-center justify-center gap-3 mt-6">
                    <VBtn type='submit'>
                        Update
                    </VBtn>

                    <!-- <VBtn color="secondary" variant="tonal" @click="onReset">
                        Cancel
                    </VBtn> -->
                </div>
            </VForm>
            <AvatarsDialog v-if="isVisibleEditDialog" v-model:isDialogVisible="isVisibleEditDialog"
                @update:avatar="onAvatarChoosen" />
        </VCardTitle>
    </VCard>
</template>

<style lang="css" scoped>
.edit-icon {
    font-size: 24px;
    color: rgb(var(--v-theme-primary)) !important;
}
</style>
