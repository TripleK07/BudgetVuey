<template>
    <v-container class="text-center">
      <v-row>
        <v-col cols="12" md="8" class="mx-auto">
          <v-card outlined>
            <v-card-title>
              <div class="headline">Pricing</div>
            </v-card-title>
            <v-card-subtitle class="mt-4">
              <span class="body-1">Totally Free, Forever!</span>
            </v-card-subtitle>
            <v-card-text>
              <p class="body-2">
                We believe in making financial management accessible to everyone. That’s why our application is completely free to use — no hidden fees, no premium features locked behind paywalls.
              </p>
              <p class="body-2">
                You can enjoy all the essential features and tools without spending a penny!
              </p>
            </v-card-text>
          </v-card>
  
          <!-- Support Section -->
          <v-card class="mt-6" outlined>
            <v-card-title>
              <div class="headline">Support Us</div>
            </v-card-title>
            <v-card-text class="mt-4">
              <p class="body-2">
                If you find the application helpful and would like to support the development, consider making a donation. Your contributions help us improve the app, add new features, and keep everything running smoothly.
              </p>
            </v-card-text>
            <v-card-actions class="justify-center">
              <v-btn color="primary" large @click="donate">
                Buy me a coffee!
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </template>
  
  <script>
  export default {
    name: 'PricingPage',
    methods: {
      donate() {
        // Replace with your donation link or logic
        window.open('https://buymeacoffee.com/triplek', '_blank');
      },
    },
  };
  </script>
  
  <style scoped>
  .headline {
    font-weight: bold;
    font-size: 1.5rem;
    padding-top: 10px;
  }
  
  .body-1 {
    font-size: 1.2rem;
    line-height: 1.5;
    color: rgb(var(--v-theme-primary));
  }
  
  .body-2 {
    font-size: 0.875rem;
  }
  
  .v-card {
    box-shadow: none;
  }

  .v-card-text{
    padding: 10px 20px;
  }
  </style>
  