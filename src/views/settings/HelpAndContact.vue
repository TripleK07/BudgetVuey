<script setup>
import { useUserDataStore } from '@/stores/userDataStore'
import About from '@/views/settings/About.vue'
import FAQ from '@/views/settings/FAQ.vue'

const userDataStore = useUserDataStore()
const isAboutDialogVisible = ref(false)
const isFAQDialogVisible = ref(false)

const onContactUs = () => {
      const email = "triplek07@gmail.com" // Replace with your email address
      const subject = "BudgetVuey App Feeback" // Optional subject
      const body = "" // Optional body text
      
      // Create mailto link
      const mailtoLink = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      
      // Open the email client
      window.location.href = mailtoLink
}

const showAboutDialog = () => {
    isAboutDialogVisible.value = true
}

const onAboutClose = (v) => {
    isAboutDialogVisible.value = v
}

const showFAQDialog = () => {
    isFAQDialogVisible.value = true
}

const onFAQClose = (v) => {
    isFAQDialogVisible.value = v
}
</script>

<template style="margin-top:5px;">
    <div class="setting-title">Help & Contact</div>
    <VCard class="card-list" style="padding-bottom: 5px;">
        <v-row>
            <v-col class="d-flex justify-start" @click="showFAQDialog">
                <span>FAQ</span>
            </v-col>
        </v-row>
        <VDivider />
        <v-row>
            <v-col class="d-flex justify-start" @click="onContactUs">
                <span>Contact Us</span>
            </v-col>
        </v-row>
        <VDivider />
        <v-row>
            <v-col class="d-flex justify-start" @click="showAboutDialog">
                <span>About</span>
            </v-col>
        </v-row>
    </VCard>
    
    <About @update:isDialogVisible="onAboutClose" v-model:isDialogVisible="isAboutDialogVisible"></About>
    <FAQ @update:isDialogVisible="onFAQClose" v-model:isDialogVisible="isFAQDialogVisible"></FAQ>
    
</template>

<style lang="css" scoped>
.v-row {
    margin: 5px 0px;
}
</style>