<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const progress = ref(0)

const goBack = () => {
    router.push('/')
}
</script>

<template>
    <div class="fullscreen-loading">
        <div class="progress-container">
            <div class="progress-bar">
                <div class="progress-fill" :style="{ width: progress + '%' }"></div>
            </div>
            <span class="progress-text">{{ Math.round(progress) }}%</span>
            <button class="back-btn" @click="goBack">返回</button>
        </div>
    </div>
</template>

<style scoped>
.fullscreen-loading {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background: rgba(0, 0, 0, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
}

.progress-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
}

.progress-bar {
    width: 400px;
    height: 30px;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 15px;
    overflow: hidden;
    border: 1px solid rgba(255, 255, 255, 0.2);
}

.progress-fill {
    height: 100%;
    background: linear-gradient(90deg, #4ade80, #22c55e);
    border-radius: 15px;
    transition: width 0.3s ease;
    box-shadow: 0 0 20px rgba(74, 222, 128, 0.6);
}

.progress-text {
    color: #fff;
    font-size: 24px;
    font-weight: bold;
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
}

.back-btn {
    margin-top: 20px;
    padding: 10px 30px;
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.3);
    border-radius: 8px;
    color: #fff;
    font-size: 16px;
    cursor: pointer;
    transition: all 0.3s ease;
}

.back-btn:hover {
    background: rgba(255, 255, 255, 0.2);
    border-color: rgba(255, 255, 255, 0.5);
}

@media (max-width: 768px) {
    .progress-bar {
        width: 280px;
        height: 24px;
    }

    .progress-text {
        font-size: 20px;
    }
}

@media (max-width: 480px) {
    .progress-bar {
        width: calc(100vw - 60px);
        max-width: 280px;
        height: 20px;
    }

    .progress-text {
        font-size: 18px;
    }

    .back-btn {
        padding: 8px 24px;
        font-size: 14px;
    }
}
</style>