<script setup>
</script>

<template>
   <VCard title="User Profile">
    <VCardTitle>
        <VRow>
            <VCol>
                <VAvatar
                    class="cursor-pointer"
                    :color="!(userData && userData.avatar) ? 'primary' : undefined"
                    :variant="!(userData && userData.avatar) ? 'tonal' : undefined"
                />
            </VCol>
            <VCol cols="12">
                <AppTextField
                placeholder="Username Here" 
                :rules="[requiredValidator]"
                autofocus
                />
            </VCol>
            <VCol cols="12">
                <AppTextField
                placeholder="Email Here" 
                :rules="[requiredValidator]" />
            </VCol>
        </VRow>
    </VCardTitle>
   </VCard>
</template>

<style lang="css" scoped>
</style>