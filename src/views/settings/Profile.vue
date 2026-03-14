<script setup>
import { onBeforeMount } from 'vue';
import { updateUserService } from '@/services/UserService'
import { useUserDataStore } from '@/stores/userDataStore'
import {  requiredValidator, alphaDashValidator } from '@validators'
import Preference from './Preference.vue';

const userData = ref()
const refForm = ref()
const isVisibleEditDialog = ref()
const isSnackbarTopEndVisible = ref(false)
const respMessage = ref({
    color: 'red',
    msg: null
})
const userDataStore = useUserDataStore()
const isEditing = ref(false)

onBeforeMount(() => {
    userData.value = userDataStore.getUserProfile()
})

const editAvatar = () => {
    isVisibleEditDialog.value = true;
}

const onAvatarChoosen = async (newAvatar) => {
    userData.value.avatar = `avatar-${newAvatar}.png`
    await updateUserProfile()
}

const cancelEdit = () => {
  isEditing.value = false;
};

const onSubmit = () => {
    refForm.value?.validate().then(async ({ valid: isValid }) => {
        if (isValid) {
           await updateUserProfile()
        } 
    })
}

const updateUserProfile =  async () => {
    var response = await updateUserService(userData.value)
    if (response.success) {
        respMessage.value.msg = 'Updated successfully.'
        respMessage.value.color = 'green'
    }
    else {
        respMessage.value.msg = 'Something went wrong! Please try again later.'
        respMessage.value.color = 'red'
    }
    isSnackbarTopEndVisible.value = true
    isEditing.value = false
}
</script>

<template>
    <VSnackbar
      v-model="isSnackbarTopEndVisible"
      location="top end"
    >
      {{respMessage.msg}}
      <template #actions>
        <VIcon icon="mingcute:close-fill" @click="isSnackbarTopEndVisible = false"></VIcon>
      </template>
    </VSnackbar>
    <div class="profile-container">
        <div class="avatar-container">
            <VAvatar class="cursor-pointer"  @click="editAvatar"
                :color="!(userData && userData.avatar) ? 'primary' : undefined"
                :variant="!(userData && userData.avatar) ? 'tonal' : undefined" size="80">
                <VImg v-if="userData && userData.avatar"
                    :src="`/images/avatars/${userData.avatar}`" />
                <VIcon v-else icon="tabler-user" />
            </VAvatar>
        </div>
        <div class="user-info">
            <div class="username-container">
                <template v-if="!isEditing">
                    <h1 class="name" @click="isEditing = true">{{ userData.username }}</h1>
                    <v-icon class="save-icon" @click="isEditing = true" icon="f7:pencil-circle-fill" style="margin-left:5px;"/> 
                </template>
                <template v-else>
                    <VForm ref="refForm" @submit.prevent="onSubmit">
                        <div style="width:150px; margin: 5px;">
                            <AppTextField
                                v-model="userData.username"
                                placeholder="Enter username"
                                :rules="[requiredValidator]"
                                class="full-width"
                                autofocus
                            />
                            <!-- :rules="[requiredValidator, alphaDashValidator]" -->
                        </div>
                    </VForm>
                    <v-icon class="save-icon" @click="onSubmit" icon="tabler-circle-check-filled" />    
                </template>
            </div>
            <p class="email">{{ userData.email }}</p>
        </div>
    </div>
    <AvatarsDialog v-if="isVisibleEditDialog" v-model:isDialogVisible="isVisibleEditDialog"
        @update:avatar="onAvatarChoosen" />
    <div style="margin-top:10px;">
        <Preference />
    </div>
</template>


<style scoped>
.save-icon {
    color: rgb(var(--v-theme-primary)) !important;
    cursor: pointer; 
}

.username-container {
  display: flex;
  align-items: center; /* Vertically center the username and the icon */
}

.username-edit-container {
  margin-top: 5px;
  width: 100%; /* Ensure the container takes up the full width */
}

.full-width {
  width: 100%; /* Ensure the text field itself takes up full width */
}

/* Basic styles for full-screen centering */
.profile-container {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 180px;
  text-align: center;
  padding: 0 20px;
}

/* Avatar styling */
.avatar-container {
  margin-top: 10px;
}

.avatar {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  object-fit: cover;
}

/* User info styling */
.user-info {
  margin-top: 0px;
}

.name {
  cursor: pointer;
  font-size: 24px;
  font-weight: bold;
  margin: 5px 0;
}

.email {
  font-size: 16px;
  color: #6d6a6a;
}

@media (max-width: 600px) {
  /* On smaller screens, adjust the size */
  .avatar {
    width: 80px;
    height: 80px;
  }
  
  .name {
    font-size: 20px;
  }
  
  .email {
    font-size: 14px;
  }
}
</style>