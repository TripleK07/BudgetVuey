<script setup>

const props = defineProps({
  isDialogVisible: {
    type: Boolean,
    required: true,
  },
})

const emit = defineEmits([
  'update:isDialogVisible',
])

const close = () => {
  emit('update:isDialogVisible', false)
}
</script>

<template>
  <VDialog v-model="props.isDialogVisible" fullscreen :scrim="false" transition="dialog-bottom-transition">
    <VCard>
      <div>
        <VToolbar color="primary">
          <VBtn icon variant="plain" @click="close">
            <VIcon color="white" icon="tabler-x" style="font-size: 2rem;"/>
          </VBtn>

        <VToolbarTitle>FAQ</VToolbarTitle>
        </VToolbar>
        <div id="content">
          <VCard>
            <VCardText>
              <h3>Can I sync between different devices?</h3>
              Yes! Since our platform is web-based, you can easily access and use it across any device or platform. For a more app-like experience, you can export the website to your home screen and use it just like a native application on your phone or tablet.
            </VCardText>
          </VCard>
          <VCard>
            <VCardText>
              <h3>Is my data secure?</h3>
              Absolutely! We use industry-standard encryption and security protocols to ensure your data is always protected. Your privacy and security are our top priority.
            </VCardText>
          </VCard>
          <VCard>
            <VCardText>
              <h3>Can I access my data offline?</h3>
              While our application is primarily web-based, if you export it to your home screen, some features may be available offline. However, full functionality requires an internet connection for real-time syncing.
            </VCardText>
          </VCard>
          <VCard>
            <VCardText>
              <h3>How do I export the website to my home screen?</h3>
              Simply visit our website on your mobile browser, tap the export or share icon, and select “Add to Home Screen.” This will create an icon on your device’s home screen that works like a native app.
            </VCardText>
          </VCard>
          <VCard>
            <VCardText>
              <h3>What is a ledger?</h3>
              A ledger is a simple way to organize and track your budget based on real-life events or categories, such as personal expenses, trips, weddings, and more. It helps you manage your finances by separating different aspects of your life, making budgeting easier and more organized.
            </VCardText>
          </VCard>
          <VCard>
            <VCardText>
              <h3>How do I add a transaction?</h3>
              It's simple! First, create a few categories, payment types, and (optionally) a budget within your desired ledger. Once that’s set up, just go to the “Transactions” section in the menu and click the "+" button to start adding your transactions.
            </VCardText>
          </VCard>
        </div>
      </div>
    </VCard>
  </VDialog>
</template>

<style lang="css" scoped>
#content .v-card {
  border-width: 1px !important;
  margin: 15px;
}

#content .v-card-text{
  padding: 10px !important;
}
</style>