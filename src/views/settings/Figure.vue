<script setup>
import { useUserDataStore } from '@/stores/userDataStore'
import { updatePreferenceService } from '@/services/Preference'

const userDataStore = useUserDataStore()

const increasePrecision = async () => {
    userDataStore.increasePrecision()
    updatePreference()
}

const decreasePrecision = async () => {
    userDataStore.decreasePrecision()
    updatePreference()
}

const updatePreference = async () => {
    await updatePreferenceService(userDataStore.getPreferences())    
}
</script>

<template style="margin-top:5px;">
    <div class="setting-title">Figure</div>
    <VCard>
        <v-row>
            <v-col class="d-flex justify-start">
                <span>Thousand separator</span>
            </v-col>
            <v-col class="d-flex justify-end">
                <v-switch 
                    v-model="userDataStore.preferences.thousand_separator"
                    @change="updatePreference" />
            </v-col>
        </v-row>
        <VDivider />
        <v-row align="center" justify="center">
            <v-col class="d-flex justify-start">
                <span>Precision</span>
            </v-col>
            <v-col class="d-flex justify-end">
                <VIcon class='precision-action' 
                    icon="gravity-ui:circle-plus-fill"  
                    @click="increasePrecision" >
                </VIcon>
                <span style="margin:0px 10px;"> {{ userDataStore.preferences.fractionDigit }}</span>
                <VIcon class='precision-action' 
                    icon="gravity-ui:circle-minus-fill"
                    @click="decreasePrecision" >
                </VIcon>
            </v-col>
        </v-row>
    </VCard>
</template>

<style lang="css" scoped>
.v-row {
    margin: 5px 0px;
}

.precision-action{
    color: rgb(var(--v-theme-primary));
}
</style>