import { defineStore } from "pinia"

export const useUserDataStore = defineStore('userData', {
    state: () => ({
        ledger: {
            id: null,
            name: null,
        },
        user:{
            id: null,
            username: null,
            email: null,
            avatar: null,
        },
        preferences:{
            id : null,
            thousand_separator : false,
            fractionDigit : 0,
            daily_reminder: false,
            reminder_time: "21:00",
        }
    }),
    actions: {
        getLedger(){
            return this.ledger
        },
        switchLedger(selectedLedger){
            this.ledger.id = selectedLedger.id
            this.ledger.name = selectedLedger.name
        },
        getUserProfile(){
            return this.user
        },
        updateUserProfile(user){
            this.user = user
        },
        getPreferences(){
            return this.preferences ?? 2
        },
        updatePreference(preference){
            this.preferences = preference
        },
        increasePrecision(){
            if(this.preferences.fractionDigit < 2)
                this.preferences.fractionDigit++;
        },
        decreasePrecision(){
            if(this.preferences.fractionDigit > 0)
                this.preferences.fractionDigit--;
        }
    },
    persist: true,
})