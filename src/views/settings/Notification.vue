<script setup>
import { useUserDataStore } from '@/stores/userDataStore'
import { updatePreferenceService } from '@/services/Preference'

const userDataStore = useUserDataStore()

const updatePreference = async () => {
    await updatePreferenceService(userDataStore.getPreferences())    
}
</script>

<template>
    <div style="font-size: 1rem;margin-bottom: 5px;">Notification</div>
    <VCard>
        <v-row>
            <v-col class="d-flex justify-start">
                <span>Daily reminder</span>
            </v-col>
            <v-col class="d-flex justify-end">
                <v-switch 
                    v-model="userDataStore.preferences.daily_reminder"
                    @change="updatePreference" />
            </v-col>
        </v-row>
        <VDivider />
        <v-row v-if="userDataStore.preferences.daily_reminder" align="center" justify="center">
            <v-col class="d-flex justify-start">
                <span>Reminder time</span>
            </v-col>
            <v-col class="d-flex justify-end" >
                <AppTextField
                    v-model="userDataStore.preferences.reminder_time"
                    type="time"
                    placeholder="21:00"
                    style="width: 140px !important; float: right;"
                    @change="updatePreference" 
                />
            </v-col>
        </v-row>
    </VCard>
</template>

<style lang="css" scoped>
.v-row {
    margin: 5px 0px;
}
</style>