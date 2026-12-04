<script setup>
const appVersion = import.meta.env.VITE_APP_VERSION
</script>

<template>
  <div class="h-100 d-flex align-center justify-space-between">
    <!-- 👉 Footer: left content -->
    <span class="d-flex align-center">
      v{{ appVersion }}
      &copy;
      {{ new Date().getFullYear() }}
      Powered By <a
        href="https://triplek07.github.io"
        target="_blank"
        rel="noopener noreferrer"
        class="text-primary ms-1"
      >TripleK</a>
    </span>
    <!-- 👉 Footer: right content -->
    <!-- <span class="d-md-flex gap-x-4 text-primary d-none">
      <a
        href="https://themeforest.net/licenses/standard"
        target="noopener noreferrer"
      >License</a>
      <a
        href="https://1.envato.market/pixinvent_portfolio"
        target="noopener noreferrer"
      >More Themes</a>
      <a
        href="https://demos.pixinvent.com/vuexy-vuejs-admin-template/documentation/"
        target="noopener noreferrer"
      >Documentation</a>
    </span> -->
  </div>
</template>
