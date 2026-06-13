<script setup>
import { useRouter } from 'vue-router'
import AdEffect from '../effects/ad.vue'

const router = useRouter()

const goBack = () => {
    router.push('/')
}
</script>

<template>
    <div class="page-container" id="cardBtnWithImg">
        <div class="card fire-card">
            <div class="navbar">
                <h2>这是火效果页面</h2>
                <button class="counter" @click="goBack">返回</button>
            </div>
            <div class="card-content fire-content">
                <div class="card-item fire-item">
                    <AdEffect />
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.page-container {
    min-height: 100vh;
    padding: 20px;
    box-sizing: border-box;
}

@media (max-width: 768px) {
    .page-container {
        padding: 10px;
    }
}

@media (max-width: 480px) {
    .page-container {
        padding: 6px;
    }
}

.fire-card {
    background: #1a1a24;
    border-color: #2a2a3a;
    box-shadow:
        rgba(0, 0, 0, 0.5) 0 20px 40px -5px,
        rgba(0, 0, 0, 0.3) 0 10px 15px -5px;
}

.fire-card .navbar {
    background: #1f1f2b;
    border-color: #2a2a3a;
}

.fire-card .navbar h2 {
    color: #e8e4dc;
}

.fire-content {
    background: transparent;
}

.fire-item {
    background: #16161f;
    border-color: #2a2a3a;
    display: flex;
    justify-content: center;
    align-items: center;
}
</style>
