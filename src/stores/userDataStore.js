import { defineStore } from "pinia"

export const useUserDataStore = defineStore('userData', {
    state: () => ({
        user:{
            id: null,
            username: null,
            email: null,
            avatar: null,
        },
        preferences:{
            fractionDigit : 2
        }
    }),
    actions:{
        getUserProfile(){
            return this.user
        },
        updateUserProfile(user){
            this.user = user
        },
        getPreferences(){
            return this.preferences ?? 2
        },
    },
    persist: true,
})