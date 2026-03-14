/**
 * Return if user is logged in
 * This is completely up to you and how you want to store the token in your frontend application
 * e.g. If you are using cookies to store the application please update this function
 */

import { useUserDataStore } from "@/stores/userDataStore"
import { getLedgerByUserIdService } from '@/services/LedgerService'
import { getPreferenceByUserIdService } from "@/services/Preference"

export const isUserLoggedIn = async () => {
    if(localStorage.getItem('userData') && localStorage.getItem('accessToken')){
        let jsonString = localStorage.getItem('userData')
        if (jsonString) {
            const userDataStore = useUserDataStore()
            let userData = JSON.parse(jsonString)
            if(userData.user.id && userData.user.id != null){
                if(!userData.ledger || userData.ledger.id == null){
                    var response = await getLedgerByUserIdService(userData.user.id)
                    userDataStore.switchLedger(response.ledger)
                }
    
                if(!userData.preferences || userData.preferences.id == null){
                    var response = await getPreferenceByUserIdService(userData.user.id)
                    userDataStore.updatePreference(response.preference)
                }
                return true;    
            }
        }
    }
    return false;
}