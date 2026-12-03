<script setup>
const expandedPanels = ref([0])

const faqs = [
  {
    icon: 'tabler-devices',
    question: 'Can I sync between different devices?',
    answer: 'Yes! Since our platform is web-based, you can easily access and use it across any device or platform. For a more app-like experience, you can export the website to your home screen and use it just like a native application on your phone or tablet.',
  },
  {
    icon: 'tabler-shield-lock',
    question: 'Is my data secure?',
    answer: 'Absolutely! We use industry-standard encryption and security protocols to ensure your data is always protected. Your privacy and security are our top priority.',
  },
  {
    icon: 'tabler-wifi-off',
    question: 'Can I access my data offline?',
    answer: 'While our application is primarily web-based, if you export it to your home screen, some features may be available offline. However, full functionality requires an internet connection for real-time syncing.',
  },
  {
    icon: 'tabler-device-mobile-plus',
    question: 'How do I export the website to my home screen?',
    answer: 'Simply visit our website on your mobile browser, tap the export or share icon, and select “Add to Home Screen.” This will create an icon on your device’s home screen that works like a native app.',
  },
  {
    icon: 'tabler-notebook',
    question: 'What is a ledger?',
    answer: 'A ledger is a simple way to organize and track your budget based on real-life events or categories, such as personal expenses, trips, weddings, and more. It helps you manage your finances by separating different aspects of your life, making budgeting easier and more organized.',
  },
  {
    icon: 'tabler-circle-plus',
    question: 'How do I add a transaction?',
    answer: 'It\'s simple! First, create a few categories, payment types, and (optionally) a budget within your desired ledger. Once that’s set up, just go to the “Transactions” section in the menu and click the "+" button to start adding your transactions.',
  },
]
</script>

<template>
  <VContainer class="faq-page px-3 px-sm-6 py-4 py-md-8">
    <VRow justify="center">
      <VCol cols="12" md="10" lg="8">
        <h2 class="text-h4 text-sm-h3 font-weight-bold mb-4 mb-sm-6">
          Frequently asked question
        </h2>

        <!-- FAQ Accordion -->
        <VExpansionPanels
          v-model="expandedPanels"
          multiple
          variant="accordion"
          class="faq-panels"
        >
          <VExpansionPanel
            v-for="(faq, index) in faqs"
            :key="faq.question"
            :value="index"
            class="faq-panel mb-3"
          >
            <VExpansionPanelTitle class="py-4 px-4 px-sm-5">
              <div class="d-flex align-center gap-3">
                <VAvatar
                  size="34"
                  color="primary"
                  variant="tonal"
                  rounded
                  class="flex-shrink-0"
                >
                  <VIcon :icon="faq.icon" size="18" />
                </VAvatar>
                <span class="text-subtitle-1 text-sm-h6 font-weight-semibold text-wrap">
                  {{ faq.question }}
                </span>
              </div>
            </VExpansionPanelTitle>

            <VExpansionPanelText class="px-1 px-sm-3 pb-2">
              <p class="text-body-2 text-sm-body-1 text-medium-emphasis mb-0 faq-answer">
                {{ faq.answer }}
              </p>
            </VExpansionPanelText>
          </VExpansionPanel>
        </VExpansionPanels>
      </VCol>
    </VRow>
  </VContainer>
</template>

<style scoped>
.faq-header-card {
  border-color: rgba(var(--v-theme-primary), 0.25);
  background: linear-gradient(
    180deg,
    rgba(var(--v-theme-primary), 0.06) 0%,
    rgba(var(--v-theme-surface), 1) 60%
  );
}

.faq-panel {
  border: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 8px !important;
  overflow: hidden;
}

.faq-answer {
  line-height: 1.65;
}
</style>
