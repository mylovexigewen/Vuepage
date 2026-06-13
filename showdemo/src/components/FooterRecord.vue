<template>
  <footer class="footer-record">
    <a
      class="footer-record__link"
      href="https://beian.miit.gov.cn/"
      target="_blank"
      rel="noopener noreferrer"
    >
      赣ICP备2025063896号-1
    </a>
  </footer>
</template>

<script setup>
</script>

<style scoped>
.footer-record {
  width: 100%;
  padding: 16px 0;
  text-align: center;
  background: transparent;
}

.footer-record__link {
  font-size: 13px;
  color: var(--text);
  text-decoration: none;
  opacity: 0.6;
  transition: opacity 0.2s ease;
}

.footer-record__link:hover {
  opacity: 1;
}
</style>
