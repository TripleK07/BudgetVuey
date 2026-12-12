<script setup>
function donate() {
  window.open('https://buymeacoffee.com/triplek', '_blank', 'noopener,noreferrer')
}
</script>

<template>
  <VContainer class="pricing-page px-3 px-sm-6 py-4 py-md-10">
    <VRow justify="center">
      <VCol cols="12" md="10" lg="8">
        <!-- Pricing Card -->
        <VCard class="pricing-hero-card text-center pa-4 pa-sm-8 mb-4 mb-sm-6" border>
          <VCardItem class="justify-center pb-2 px-0">
            <div class="d-flex flex-column align-center gap-3">
              <VAvatar
                size="52"
                color="primary"
                variant="tonal"
                rounded="lg"
              >
                <VIcon icon="tabler-gift" size="28" />
              </VAvatar>

              <VCardTitle class="text-h4 text-sm-h3 font-weight-bold text-wrap">
                Pricing
              </VCardTitle>

              <VChip
                color="primary"
                variant="tonal"
                size="default"
                class="font-weight-semibold px-4"
              >
                Totally Free, Forever!
              </VChip>
            </div>
          </VCardItem>

          <VCardText class="pricing-copy mx-auto pt-3 pt-sm-4 px-1 px-sm-4">
            <p class="text-body-2 text-sm-body-1 text-medium-emphasis mb-3 mb-sm-4">
              We believe in making financial management accessible to everyone. That’s why our application is completely free to use — no hidden fees, no premium features locked behind paywalls.
            </p>
            <p class="text-body-2 text-sm-body-1 font-weight-medium text-high-emphasis mb-0">
              You can enjoy all the essential features and tools without spending a penny!
            </p>
          </VCardText>
        </VCard>

        <!-- Support Card -->
        <VCard class="support-card text-center pa-4 pa-sm-8" border>
          <VCardItem class="justify-center pb-2 px-0">
            <div class="d-flex flex-column align-center gap-3">
              <VAvatar
                size="48"
                color="primary"
                variant="tonal"
                rounded="lg"
              >
                <VIcon icon="tabler-coffee" size="26" />
              </VAvatar>

              <VCardTitle class="text-h5 text-sm-h4 font-weight-bold text-wrap">
                Support Us
              </VCardTitle>
            </div>
          </VCardItem>

          <VCardText class="pricing-copy mx-auto pt-2 pt-sm-3 pb-5 pb-sm-6 px-1 px-sm-4">
            <p class="text-body-2 text-sm-body-1 text-medium-emphasis mb-0">
              If you find the application helpful and would like to support the development, consider making a donation. Your contributions help us improve the app, add new features, and keep everything running smoothly.
            </p>
          </VCardText>

          <VCardActions class="justify-center pt-0 px-1 px-sm-4">
            <VBtn
              color="primary"
              size="large"
              variant="elevated"
              prepend-icon="tabler-coffee"
              :block="$vuetify.display.xs"
              class="px-6 coffee-action"
              @click="donate"
            >
              Buy me a coffee!
            </VBtn>
          </VCardActions>
        </VCard>
      </VCol>
    </VRow>
  </VContainer>
</template>

<style scoped>
.pricing-hero-card {
  border-color: rgba(var(--v-theme-primary), 0.25);
  background: linear-gradient(
    180deg,
    rgba(var(--v-theme-primary), 0.06) 0%,
    rgba(var(--v-theme-surface), 1) 45%
  );
}

.support-card {
  background-color: rgb(var(--v-theme-surface));
}

.pricing-copy {
  max-inline-size: 620px;
  line-height: 1.7;
}
</style>

<style scoped>
.coffee-action, .coffee-action :deep(.v-icon) { color: rgb(var(--v-theme-primary)) !important; }
.coffee-action { background: rgba(var(--v-theme-primary), .1); }
</style>
