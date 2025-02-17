import { defineStore } from "pinia"

export const useUserDataStore = defineStore('userData', {
    state: () => ({
        user:{
            id: null,
            username: null,
            email: null,
            avatar: null,
        }
    }),
    actions:{
        getUserProfile(){
            return this.user
        },
        updateUserProfile(user){
            this.user = user
        }
    },
    persist: true,
})