<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const goBack = () => {
    router.push('/')
}
</script>

<template>
    <div class="page-container" id="cardBtnWithImg">
        <div class="card">
            <div class="navbar">
                <h2>卡片 2</h2>
                <button class="counter" @click="goBack">返回</button>
            </div>
            <div class="card-content">
                <div class="card-item">
                    <h5>卡片 2</h5>
                    <p>这是卡片 2 的内容</p>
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
</style>