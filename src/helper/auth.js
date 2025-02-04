export const getCurrentUserInfo = () => {
    return JSON.parse(localStorage.getItem("userData") || "{}")
}