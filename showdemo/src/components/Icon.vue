<script setup lang="ts">
import { computed } from 'vue'
import { iconPaths } from '../data/icons'

const props = withDefaults(defineProps<{
  name: string
  size?: number
  color?: string
  strokeWidth?: number
  opacity?: number
}>(), {
  size: 22,
  color: 'currentColor',
  strokeWidth: 2,
  opacity: 1,
})

const svgAttrs = computed(() => ({
  width: props.size,
  height: props.size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: props.color,
  'stroke-width': props.strokeWidth,
  'stroke-linecap': 'round',
  'stroke-linejoin': 'round',
}))

const paths = computed(() => iconPaths[props.name])
</script>

<template>
  <svg v-bind="svgAttrs" :style="{ opacity: opacity }">
    <template v-for="(d, i) in paths" :key="i">
      <path v-if="d.type === 'path'" :d="d.value" />
      <polyline v-else-if="d.type === 'polyline'" :points="d.value" />
      <circle v-else-if="d.type === 'circle'" :cx="d.cx" :cy="d.cy" :r="d.r" />
      <line v-else-if="d.type === 'line'" :x1="d.x1" :y1="d.y1" :x2="d.x2" :y2="d.y2" />
      <rect v-else-if="d.type === 'rect'" :x="d.x" :y="d.y" :width="d.width" :height="d.height" :rx="d.rx" :ry="d.ry" />
      <polygon v-else-if="d.type === 'polygon'" :points="d.value" />
    </template>
  </svg>
</template>
