<script setup>
import { computed } from 'vue'

const props = defineProps({
  card: {
    type: Object,
    required: true
  },
  imageUrl: {
    type: String,
    default: ''
  },
  isLoaded: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['click'])

const handleClick = (event) => {
  emit('click', event)
}

const displayImageUrl = computed(() => {
  if (!props.isLoaded) {
    return new URL('/src/assets/images/error.png', import.meta.url).href
  }
  return props.imageUrl
})
</script>

<template>
  <div
    class="card-item card-btn-with-img"
    :style="{ backgroundImage: `url(${displayImageUrl})` }"
    @click="handleClick"
  >
    <h5>{{ card.title }}</h5>
    <p>{{ card.description }}</p>
  </div>
</template>

<style scoped>
.card-item {
  margin: var(--spacing-md);
  border: 1px solid var(--card-border);
  border-radius: var(--card-radius);
  padding: var(--card-padding);
  min-height: 120px;
  background: var(--card-bg);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  transition: var(--card-transition);
  cursor: pointer;
  background-size: cover;
  background-repeat: no-repeat;
  background-position: center center;
  background-attachment: fixed;
}

.card-item:hover {
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}
</style>