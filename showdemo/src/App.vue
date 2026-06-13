<template>
  <div class="app-wrapper">
    <!-- 全局共享背景 -->
    <div class="global-bg"></div>

    <router-view />
    <FooterRecord />
  </div>
</template>

<script setup>
import FooterRecord from './components/FooterRecord.vue'
</script>

<style>
.app-wrapper {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  position: relative;
}

.app-wrapper > :first-child {
  flex: 1;
}
</style>
