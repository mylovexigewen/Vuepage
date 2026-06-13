<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { cards } from '../data/cards'
import Icon from './Icon.vue'

const router = useRouter()
const showSettings = ref(false)
const navStuck = ref(false)

const handleBellClick = () => {
  console.log('[消息] 消息按钮被点击了')
}

const handleDownloadClick = () => {
  console.log('[下载] 下载按钮被点击了')
}

const goToPage = (id) => {
  router.push(`/show/${id}`)
}

const navWidthPx = ref(null) // 宽度(px)，null=使用CSS默认
const navBorderRadius = ref(16) // 圆角值，默认16px

const loadedImages = ref({})
const cardRefs = ref({})

const loadingVisible = ref(false)
const loadingProgress = ref(0)
const loadingFadeOut = ref(false)

const totalImages = cards.length
let loadedCount = 0

const getImageUrl = (cardId) => {
  return new URL(`/src/assets/images/card_${cardId}.png`, import.meta.url).href
}

const loadImage = (cardId) => {
  return new Promise((resolve) => {
    if (loadedImages.value[cardId]) {
      resolve()
      return
    }
    const img = new Image()
    img.src = getImageUrl(cardId)
    img.onload = () => {
      loadedImages.value[cardId] = true
      loadedCount++
      loadingProgress.value = (loadedCount / totalImages) * 100
      resolve()
    }
    img.onerror = () => {
      loadedImages.value[cardId] = true
      loadedCount++
      loadingProgress.value = (loadedCount / totalImages) * 100
      resolve()
    }
  })
}

const loadImagesInBatch = async (ids, batchSize = 2, delay = 300) => {
  for (let i = 0; i < ids.length; i += batchSize) {
    const batch = ids.slice(i, i + batchSize)
    await Promise.all(batch.map(id => loadImage(id)))
    if (i + batchSize < ids.length) {
      await new Promise(resolve => setTimeout(resolve, delay))
    }
  }
}

let observer = null
let scrollHandler = null

onMounted(async () => {
  const initialLoad = cards.slice(0, 4).map(c => c.id)
  const lazyLoad = cards.slice(4).map(c => c.id)

  // 检查是否首次加载
  const hasLoadedBefore = localStorage.getItem('indexPageLoaded')

  if (!hasLoadedBefore) {
    loadingVisible.value = true
    await loadImagesInBatch(initialLoad, 2, 300)
    loadingProgress.value = 100

    setTimeout(() => {
      loadingFadeOut.value = true
      setTimeout(() => {
        loadingVisible.value = false
        localStorage.setItem('indexPageLoaded', 'true')
      }, 500)
    }, 300)
  } else {
    // 非首次加载，静默加载图片不显示动画
    initialLoad.forEach(id => loadImage(id))
  }

  await nextTick()

  // 监听导航栏吸顶状态
  const navEl = document.querySelector('.sticky-nav')
  // navEl.offsetTop = 导航栏在文档中的原始位置，不随滚动速度变化
  let navOffsetTop = 0

  if (navEl) {
    navOffsetTop = navEl.offsetTop

    const navObserver = new IntersectionObserver(
      ([e]) => {
        try {
          navStuck.value = !e.isIntersecting
        } catch (err) {
          console.error('[navObserver error]', err)
        }
      },
      { threshold: [1], rootMargin: '-1px 0px 0px 0px' }
    )
    navObserver.observe(navEl)
  }

  // 监听滚动，动态调整导航栏宽度和圆角
  scrollHandler = () => {
    try {
      const scrollY = window.scrollY

      // 直接用 offsetTop 判断：滚动距离 >= 原始位置 = 吸顶中
      if (scrollY < navOffsetTop) {
        navWidthPx.value = null
        navBorderRadius.value = 16
        return
      }

      // 吸顶后的滚动距离，直接用线性比例计算
      const scrollDistance = scrollY - navOffsetTop

      const viewportW = window.innerWidth
      const startPx = Math.round(viewportW * 0.8)
      const endPx = viewportW

      const progress = Math.min(scrollDistance / 100, 1)
      navWidthPx.value = Math.round(startPx + (endPx - startPx) * progress)
      navBorderRadius.value = Math.round(16 * (1 - progress))
    } catch (err) {
      console.error('[scrollHandler error]', err)
    }
  }

  window.addEventListener('scroll', scrollHandler)

  observer = new IntersectionObserver((entries) => {
    try {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const cardId = entry.target.dataset.cardId
          if (cardId && !loadedImages.value[cardId]) {
            loadImage(cardId)
            observer.unobserve(entry.target)
          }
        }
      })
    } catch (err) {
      console.error('[lazyObserver error]', err)
    }
  }, { rootMargin: '100px' })

  lazyLoad.forEach(id => {
    const el = cardRefs.value[id]
    if (el) {
      observer.observe(el)
    }
  })
})

onUnmounted(() => {
  if (scrollHandler) {
    window.removeEventListener('scroll', scrollHandler)
  }
})

const handleLogout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  showSettings.value = false
  router.push('/login')
}
</script>

<template>
  <div id="bg">
    <!-- 装饰元素 -->
    <div class="deco-blob deco-blob-1"></div>
    <div class="deco-blob deco-blob-2"></div>
    <div class="deco-dots"></div>
    <transition name="fade-loading">
      <div v-if="loadingVisible" class="loading-overlay" :class="{ 'fade-out': loadingFadeOut }">
        <div class="loading-content">
          <div class="loading-title">加载资源中...</div>
          <div class="loading-bar-container">
            <div class="loading-bar">
              <div class="loading-fill" :style="{ width: loadingProgress + '%' }"></div>
            </div>
            <span class="loading-percent">{{ Math.round(loadingProgress) }}%</span>
          </div>
        </div>
      </div>
    </transition>
    <!-- 导航栏 -->
    <div class="card sticky-nav sticky-nav-base" :class="{ stuck: navStuck }" :style="{ width: navWidthPx !== null ? navWidthPx + 'px' : '80%', borderRadius: `${navBorderRadius}px` }">
        <div class="card-container six">
          <div class="card-item nav-span">
            <div class="nav-col nav-col-first">
              <Icon name="home" :size="22" color="var(--accent)" />
              <div class="nav-line"></div>
            </div>
            <div class="nav-hover nav-col" @click="goToPage('001')">
               <span class="nav-col-text">火</span>
               <div class="nav-line"></div>
             </div>
             <div class="nav-hover nav-col" @click="goToPage('002')">
               <span class="nav-col-text">卡片2</span>
               <div class="nav-line"></div>
             </div>
             <div class="nav-hover nav-col" @click="goToPage('003')">
               <span class="nav-col-text">卡片3</span>
               <div class="nav-line"></div>
             </div>
             <div class="nav-hover nav-col" @click="goToPage('004')">
              <span class="nav-col-text">卡片4</span>
              <div class="nav-line"></div>
            </div>
          </div>

          <div class="card-item nav-actions">
            <button class="counter" @click="handleBellClick">
              <Icon name="bell" :size="18" />
              消息
            </button>
            <button class="counter" @click="showSettings = !showSettings">
              <Icon name="settings" :size="18" />
              设置
            </button>
          </div>
        </div>
    </div>
    <!-- 卡片外层 -->
    <div class="card card-main">
      <!-- 标题栏 -->
      <nav class="navbar">
        <div class="nav-head">
          <Icon name="grid" :size="24" color="var(--accent)" />
          <h2>一个桌面宠物应用</h2>
        </div>
      </nav>

      <div class="card inset-card">
        <div class="card-container two">
          <div class="card-item card-img-max">
            <img src="../assets/images/example.png" alt="示例图" class="img-full">
          </div>
          <div class="card-content card-content-wrap">
            <div class="card-item app-icon-box">
              <img src="/icon.png" alt="app icon" class="app-icon-img" />
            </div>
            <div class="card-item app-info-bar">
              <div class="app-info-left">
                <Icon name="app" :size="28" color="var(--accent)" />
                <h3 class="app-title">Desktop Pet — 桌面宠物</h3>
              </div>
              <button class="counter btn-download" @click="handleDownloadClick">
                <Icon name="download" :size="18" />
                下载
              </button>
            </div>
            <div class="card-item app-desc-box">
              <p class="desc-text">
                一款基于 LWJGL3 + OpenGL 开发的 Windows 桌面宠物应用。支持 Spine 2D 骨骼动画角色渲染，模仿鹰角启动器 UI
              </p>
              <p class="desc-meta">
                技术栈：Java 21 · LWJGL3 · Dear ImGui · Spine-libgdx
              </p>
              <p class="desc-meta">
                版权声明：本应用为爱好者制作的二次创作（二创）作品，并非官方出品。应用源码采用 GNU General Public License v3.0 开源协议。
              </p>
              <p class="desc-meta">
                仓库内包含的 Spine 资源文件及立绘素材版权归 <a href="https://www.hypergryph.com/" target="_blank" rel="noopener noreferrer" class="desc-link">上海鹰角网络科技有限公司</a>（《明日方舟》）所有，仅供学习交流使用，禁止用于任何商业用途。如有侵权请联系删除。
              </p>
            </div>
          </div>
        </div>

        <div class="card-container two">
          <div class="card-item">
            <p>占位</p>
          </div>
          <div class="card-item">
            <p>占位</p>
          </div>
        </div>

      </div>

      <!-- 设置弹窗 -->
      <transition name="slide">
        <div v-if="showSettings" class="settings-panel">
          <div class="navbar">
            <div class="nav-head">
              <Icon name="settings" :size="22" color="var(--accent)" />
              <h2 class="settings-title">设置</h2>
            </div>
          </div>
          <div class="card-item">
            <div class="user-info-row">
              <Icon name="user" :size="20" color="var(--text)" />
              <p class="user-info-text">用户信息</p>
            </div>
            <div class="mobile-only">
              <hr class="divider" />
              <button class="counter btn-full-width" @click="handleBellClick">
                <Icon name="bell" :size="18" />
                消息
              </button>
              <hr class="divider" />
            </div>
            <button class="counter btn-full-width" @click="handleLogout">
              <Icon name="logout" :size="18" />
              退出登录
            </button>
          </div>
          <button class="counter btn-close" @click="showSettings = false">
            <Icon name="close" :size="18" />
            关闭
          </button>
        </div>
      </transition>
    </div>

    <!-- 移动端底部导航栏 -->
    <div class="mobile-bottom-nav">
      <div class="mobile-nav-item" @click="goToPage('001')">
        <Icon name="star" :size="22" color="var(--accent)" />
        <span>火</span>
      </div>
      <div class="mobile-nav-item" @click="goToPage('002')">
        <Icon name="grid" :size="22" color="var(--accent)" />
        <span>卡片2</span>
      </div>
      <div class="mobile-nav-item" @click="goToPage('003')">
        <Icon name="image" :size="22" color="var(--accent)" />
        <span>卡片3</span>
      </div>
      <div class="mobile-nav-item" @click="goToPage('004')">
        <Icon name="calendar" :size="22" color="var(--accent)" />
        <span>卡片4</span>
      </div>
      <div class="mobile-nav-item" @click="showSettings = !showSettings">
        <Icon name="settings" :size="22" color="var(--accent)" />
        <span>设置</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* ===== 自定义滚动条 ===== */
:deep(.custom-scrollbar) {
  overflow: overlay;
  scrollbar-width: thin;
  scrollbar-color: rgba(100, 100, 100, 0.4) transparent;
}

:deep(.custom-scrollbar::-webkit-scrollbar) {
  width: 6px;
  height: 6px;
}

:deep(.custom-scrollbar::-webkit-scrollbar-track) {
  background: transparent;
  border-radius: 3px;
}

:deep(.custom-scrollbar::-webkit-scrollbar-thumb) {
  background: rgba(100, 100, 100, 0.4);
  border-radius: 3px;
  transition: background 0.2s;
}

:deep(.custom-scrollbar::-webkit-scrollbar-thumb:hover) {
  background: rgba(100, 100, 100, 0.7);
}

:deep(.custom-scrollbar::-webkit-scrollbar-thumb:active) {
  background: rgba(100, 100, 100, 0.9);
}

:deep(.custom-scrollbar::-webkit-scrollbar-corner) {
  background: transparent;
}

.sticky-nav {
  z-index: 2;
}

/* ===== 导航栏网格卡片 ===== */
.nav-span {
  min-height: 20px;
  grid-column: span 5;
  display: flex;
  align-items: center;
  gap: 0;
  padding: 0;
  margin: 12px 0;
}

.nav-col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 2px 0;
  cursor: pointer;
  border-right: 1px solid var(--border);
}

.nav-col:last-child {
  border-right: none;
}

.nav-col-text {
  font-size: 0.75rem;
  color: var(--text);
}

.nav-hover {
  transition: background-color 0.2s ease;
}

.nav-hover:hover {
  background-color: var(--accent-bg);
}

.nav-line {
  width: 32px;
  height: 2px;
  background: var(--accent);
  border-radius: 1px;
  box-shadow: 0 0 3px var(--accent);
  transition: box-shadow 0.2s ease;
}

.nav-hover:hover .nav-line {
  box-shadow: 0 0 8px var(--accent), 0 0 12px var(--accent);
}

.nav-actions {
  min-height: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
  grid-column: 6;
  justify-content: flex-end;
  width: max-content;
  justify-self: end;
  margin: 12px 0;
  padding: 15px;
}

.nav-actions .counter {
  margin-bottom: 0;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 6px;
}

/* ===== 应用卡片区 ===== */
.inset-card {
  box-shadow: inset 0px 1px 2px rgba(0, 0, 0, 0.15);
}

.card-content-wrap {
  flex-wrap: wrap;
}

.card-img-max {
  max-width: 100%;
}

.img-full {
  max-width: 100%;
  height: auto;
}

.app-icon-box {
  width: 100px;
  height: 100px;
  min-height: 100px;
  padding: 0;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  overflow: hidden;
}

.app-icon-img {
  width: 60%;
  height: 60%;
  object-fit: contain;
}

.app-info-bar {
  height: 100px;
  min-height: 100px;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0;
  padding: 0 20px;
}

.app-info-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.app-title {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--text-h);
  white-space: nowrap;
}

.btn-download {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 0;
}

.app-desc-box {
  height: auto;
  min-height: 100px;
  width: 100%;
  margin: 0;
  padding: 20px;
}

.desc-text {
  margin: 0 0 12px 0;
  font-size: 0.85rem;
  line-height: 1.6;
  color: var(--text);
}

.desc-meta {
  margin: 0 0 12px 0;
  font-size: 0.8rem;
  line-height: 1.5;
  color: var(--text-light);
}

.desc-meta:last-child {
  margin-bottom: 0;
}

.desc-link {
  color: var(--accent);
  text-decoration: underline;
}

/* ===== 布局 & 通用 ===== */
.card-main {
  margin: var(--spacing-xl);
}

.nav-head {
  display: flex;
  align-items: center;
  gap: 10px;
}

/* ===== 设置面板 ===== */
.settings-panel {
  position: fixed;
  top: 0;
  right: 0;
  width: 300px;
  height: 100vh;
  background: var(--bg);
  border-left: 1px solid var(--border);
  padding: var(--container-padding);
  z-index: 1000;
}

.user-info-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.user-info-text {
  font-size: 16px;
  margin: 0;
}

.divider {
  border: none;
  border-top: 1px solid var(--border);
  margin: 12px auto;
  width: 80%;
}

.btn-full-width {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  justify-content: center;
}

.btn-close {
  display: flex;
  align-items: center;
  gap: 6px;
}

.settings-title {
  margin: 0;
}

/* ===== 吸顶导航基础样式 ===== */
.sticky-nav-base {
  margin: var(--spacing-xl) auto;
  min-height: auto;
  padding: 8px 32px;
  position: sticky;
  top: 0;
  box-sizing: border-box;
  max-width: calc(100vw - 12px);
  transition: width 0.1s ease, border-radius 0.1s ease;
}

/* ===== 窄屏响应式 ===== */
@media (max-width: 768px) {
  .card-main {
    margin: var(--spacing-md) 6px;
  }

  .sticky-nav-base {
    margin: var(--spacing-md) auto;
    padding: 6px 12px;
  }

  .nav-span {
    flex-wrap: wrap;
    gap: 2px;
  }

  .nav-col {
    flex: 0 0 auto;
    min-width: 50px;
    padding: 4px 0;
  }

  .nav-col-text {
    font-size: 0.65rem;
  }

  .nav-line {
    width: 20px;
  }

  .nav-actions {
    grid-column: auto;
    justify-self: center;
    margin: 6px 0;
    padding: 8px;
  }

  .nav-actions .counter {
    font-size: 12px;
    padding: 4px 8px;
    gap: 4px;
  }

  /* 图标和下载栏保持同行 */
  .card-content-wrap {
    flex-direction: row !important;
    flex-wrap: wrap;
    align-items: flex-start;
    text-align: left;
  }

  .app-icon-box {
    width: 80px;
    height: 80px;
    min-height: 80px;
    flex-shrink: 0;
  }

  .app-info-bar {
    flex: 1;
    min-width: 0;
    height: 80px;
    min-height: 80px;
    padding: 0 12px;
    flex-direction: row;
  }

  .app-desc-box {
    width: 100%;
    flex-basis: 100%;
  }

  .app-info-left {
    flex: 1;
    min-width: 0;
    width: auto;
  }

  .app-title {
    white-space: normal;
    font-size: 0.95rem;
  }

  .btn-download {
    flex-shrink: 0;
    width: auto;
    justify-content: center;
  }

  .settings-panel {
    width: 280px;
  }
}

@media (max-width: 480px) {
  .sticky-nav-base {
    padding: 4px 8px;
  }

  .nav-span {
    gap: 0;
  }

  .nav-col {
    min-width: 40px;
    padding: 3px 0;
  }

  .nav-col-text {
    font-size: 0.6rem;
  }

  .nav-line {
    width: 16px;
  }

  .nav-actions {
    gap: 4px;
  }

  .nav-actions .counter {
    font-size: 11px;
    padding: 3px 6px;
  }

  .settings-panel {
    width: 280px;
    border-radius: var(--card-radius) 0 0 var(--card-radius);
    padding: var(--spacing-md);
  }

  .app-icon-box {
    width: 60px;
    height: 60px;
    min-height: 60px;
  }

  .app-info-bar {
    height: 60px;
    min-height: 60px;
    padding: 0 8px;
  }

  .app-info-left {
    gap: 6px;
  }
}

/* ===== 移动端底部导航栏 ===== */
.mobile-bottom-nav {
  display: none;
}

.mobile-nav-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  cursor: pointer;
  padding: 6px 12px;
  border-radius: 8px;
  transition: background 0.2s;
  -webkit-tap-highlight-color: transparent;
  user-select: none;
}

.mobile-nav-item:active {
  background: var(--accent-bg);
}

.mobile-nav-item span {
  font-size: 0.6rem;
  color: var(--text);
  white-space: nowrap;
}

@media (max-width: 768px) {
  /* 隐藏桌面导航，显示底部导航 */
  .sticky-nav {
    display: none !important;
  }

  .mobile-bottom-nav {
    display: flex;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: var(--card-bg);
    border-top: 1px solid var(--card-border);
    z-index: 100;
    justify-content: space-around;
    align-items: center;
    padding: 8px 4px;
    padding-bottom: max(8px, env(safe-area-inset-bottom));
    box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.08);
  }

  /* 为底部导航腾出空间 */
  #bg {
    padding-bottom: 70px;
  }
}

/* 桌面端隐藏手机专用元素 */
@media (min-width: 769px) {
  .mobile-only {
    display: none;
  }
}
</style>
