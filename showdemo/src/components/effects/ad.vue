<template>
  <div class="fire-container" ref="containerRef">
    <canvas ref="canvasRef"></canvas>
    <!-- 可选：在火焰上方叠加文字 -->
    <div class="fire-text">FLAME</div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const canvasRef = ref(null)
const containerRef = ref(null)
let animationId = null

// 火焰粒子配置
const CONFIG = {
  particleCount: 300,      // 粒子数量
  baseSize: 4,             // 基础大小
  speed: 2.5,              // 上升速度
  spread: 1.5,             // 水平扩散范围
  life: 80,                // 粒子生命周期(帧)
  colors: [                // 火焰渐变色（从内到外）
    'rgba(255, 255, 200, ',  // 白黄芯
    'rgba(255, 200, 50, ',   // 金黄
    'rgba(255, 120, 20, ',   // 橙色
    'rgba(200, 50, 10, ',    // 红橙
    'rgba(100, 20, 5, ',     // 暗红
  ]
}

class Particle {
  constructor(canvas) {
    this.canvas = canvas
    this.reset()
  }

  reset() {
    // 从底部中心区域生成
    this.x = this.canvas.width / 2 + (Math.random() - 0.5) * 60
    this.y = this.canvas.height + 10
    this.size = Math.random() * CONFIG.baseSize + 1
    this.speedY = Math.random() * CONFIG.speed + 1
    this.speedX = (Math.random() - 0.5) * CONFIG.spread
    this.life = Math.random() * CONFIG.life + 20
    this.maxLife = this.life
    this.colorIndex = 0
  }

  update() {
    this.y -= this.speedY
    this.x += this.speedX + (Math.random() - 0.5) * 0.5 // 添加抖动模拟气流
    this.life--
    this.size *= 0.97 // 逐渐缩小

    // 根据生命进度选择颜色
    const progress = 1 - this.life / this.maxLife
    this.colorIndex = Math.min(
      Math.floor(progress * CONFIG.colors.length),
      CONFIG.colors.length - 1
    )

    if (this.life <= 0 || this.size < 0.3) {
      this.reset()
    }
  }

  draw(ctx) {
    const alpha = Math.max(this.life / this.maxLife, 0)
    const colorBase = CONFIG.colors[this.colorIndex]
    ctx.fillStyle = `${colorBase}${alpha})`
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
    ctx.fill()
  }
}

onMounted(() => {
  const canvas = canvasRef.value
  const container = containerRef.value
  const ctx = canvas.getContext('2d')

  // 设置画布尺寸
  const resize = () => {
    canvas.width = container.clientWidth
    canvas.height = container.clientHeight
  }
  resize()
  window.addEventListener('resize', resize)

  // 初始化粒子池
  const particles = Array.from(
    { length: CONFIG.particleCount },
    () => new Particle(canvas)
  )

  // 动画循环
  const animate = () => {
    // 使用半透明黑色覆盖实现拖尾效果
    ctx.fillStyle = 'rgba(0, 0, 0, 0.15)'
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // 使用 additive blending 让重叠粒子更亮
    ctx.globalCompositeOperation = 'lighter'

    particles.forEach(p => {
      p.update()
      p.draw(ctx)
    })

    ctx.globalCompositeOperation = 'source-over'
    animationId = requestAnimationFrame(animate)
  }

  animate()

  // 清理函数保存到实例上以便卸载时调用
  canvas._cleanup = () => {
    window.removeEventListener('resize', resize)
    cancelAnimationFrame(animationId)
  }
})

onUnmounted(() => {
  canvasRef.value?._cleanup?.()
})
</script>

<style scoped>
.fire-container {
  position: relative;
  width: 100%;
  height: 400px;
  background: #0a0a0a;
  overflow: hidden;
  border-radius: 12px;
}

@media (max-width: 768px) {
  .fire-container {
    height: 300px;
  }
}

@media (max-width: 480px) {
  .fire-container {
    height: 240px;
  }
}

canvas {
  display: block;
  width: 100%;
  height: 100%;
}

.fire-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 72px;
  font-weight: 900;
  font-family: 'Arial Black', sans-serif;
  color: transparent;
  /* 文字本身用火焰色渐变 + 发光 */
  background: linear-gradient(to top, #ff3300, #ffaa00, #ffffcc);
  -webkit-background-clip: text;
  background-clip: text;
  text-shadow:
    0 0 20px rgba(255, 100, 0, 0.8),
    0 0 40px rgba(255, 60, 0, 0.5),
    0 0 80px rgba(255, 30, 0, 0.3);
  pointer-events: none;
  user-select: none;
  letter-spacing: 8px;
}

@media (max-width: 768px) {
  .fire-text {
    font-size: 48px;
    letter-spacing: 4px;
  }
}

@media (max-width: 480px) {
  .fire-text {
    font-size: 32px;
    letter-spacing: 2px;
  }
}
</style>