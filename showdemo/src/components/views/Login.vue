<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { login } from '@/api/auth'
import { useAuthStore } from '@/stores/authStore'

const router = useRouter()
const authStore = useAuthStore()
const username = ref('')
const password = ref('')
const errorMsg = ref('')
const isLoading = ref(false)

const handleLogin = async () => {
  if (!username.value || !password.value) {
    errorMsg.value = '请输入用户名和密码'
    return
  }

  errorMsg.value = ''
  isLoading.value = true

  try {
    const response = await login(username.value, password.value)

    if (response.data.success) {
      authStore.setAuth(response.data.token, response.data.user)
      router.push('/')
    } else {
      errorMsg.value = response.data.message || '登录失败'
    }
  } catch (error) {
    errorMsg.value = '登录失败，请检查网络连接'
    console.error(error)
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="login-container">
    <div class="login-card">
      <div class="brand">
        <div class="brand-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2L2 7l10 5 10-5-10-5z"/>
            <path d="M2 17l10 5 10-5"/>
            <path d="M2 12l10 5 10-5"/>
          </svg>
        </div>
        <h1>欢迎回来</h1>
        <p class="subtitle">请登录您的账户</p>
      </div>

      <div v-if="errorMsg" class="error-toast">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <span>{{ errorMsg }}</span>
      </div>

      <form @submit.prevent="handleLogin" class="login-form">
        <div class="input-group">
          <label>用户名</label>
          <div class="input-wrap">
            <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
            <input
              v-model="username"
              type="text"
              placeholder="请输入用户名"
              :disabled="isLoading"
            />
          </div>
        </div>

        <div class="input-group">
          <label>密码</label>
          <div class="input-wrap">
            <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
            <input
              v-model="password"
              type="password"
              placeholder="请输入密码"
              :disabled="isLoading"
            />
          </div>
        </div>

        <button
          type="submit"
          class="login-btn"
          :disabled="isLoading"
        >
          <span v-if="isLoading" class="spinner"></span>
          <span v-else>登录</span>
        </button>
      </form>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #B8DED0;
  padding: 20px;
}

.login-card {
  width: 100%;
  max-width: 420px;
  padding: 48px 40px;
  background: rgba(230, 227, 197, 0.95);
  border-radius: 20px;
  box-shadow:
    0 20px 60px rgba(45, 74, 62, 0.15),
    0 8px 24px rgba(45, 74, 62, 0.1);
  backdrop-filter: blur(10px);
}

.brand {
  text-align: center;
  margin-bottom: 36px;
}

.brand-icon {
  width: 56px;
  height: 56px;
  margin: 0 auto 20px;
  background: #5a8a7a;
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 24px rgba(90, 138, 122, 0.3);
}

.brand-icon svg {
  width: 28px;
  height: 28px;
  color: #E6E3C5;
}

.brand h1 {
  font-size: 28px;
  font-weight: 600;
  color: #2d4a3e;
  margin: 0 0 8px;
  letter-spacing: -0.5px;
}

.subtitle {
  font-size: 15px;
  color: #7a9e8e;
  margin: 0;
}

.error-toast {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  background: rgba(192, 57, 43, 0.1);
  border: 1px solid rgba(192, 57, 43, 0.2);
  border-radius: 12px;
  margin-bottom: 20px;
  color: #c0392b;
  font-size: 14px;
}

.error-toast svg {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.input-group label {
  font-size: 14px;
  font-weight: 500;
  color: #2d4a3e;
  padding-left: 4px;
}

.input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 14px;
  width: 20px;
  height: 20px;
  color: #7a9e8e;
  pointer-events: none;
  transition: color 0.3s ease;
}

.input-wrap input {
  width: 100%;
  padding: 14px 14px 14px 46px;
  border: 1.5px solid #a8c9bb;
  border-radius: 12px;
  font-size: 15px;
  box-sizing: border-box;
  background: #f0eed8;
  color: #2d4a3e;
  transition: all 0.3s ease;
}

.input-wrap input::placeholder {
  color: #9ab8aa;
}

.input-wrap input:hover {
  border-color: #8ab5a0;
}

.input-wrap input:focus {
  outline: none;
  border-color: #5a8a7a;
  box-shadow: 0 0 0 4px rgba(90, 138, 122, 0.15);
}

.input-wrap input:focus + .input-icon,
.input-wrap:focus-within .input-icon {
  color: #5a8a7a;
}

.login-btn {
  width: 100%;
  padding: 16px;
  margin-top: 8px;
  background-color: #5a8a7a;
  color: #E6E3C5;
  border: none;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 52px;
}

.login-btn:hover:not(:disabled) {
  background-color: #4a7a6a;
  transform: translateY(-1px);
  box-shadow: 0 8px 24px rgba(90, 138, 122, 0.3);
}

.login-btn:active:not(:disabled) {
  transform: translateY(0);
}

.login-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

@media (max-width: 480px) {
  .login-container {
    padding: 10px;
  }

  .login-card {
    padding: 32px 24px;
    border-radius: 16px;
  }

  .brand h1 {
    font-size: 24px;
  }

  .input-wrap input {
    padding: 12px 12px 12px 40px;
    font-size: 14px;
  }

  .input-icon {
    left: 12px;
    width: 18px;
    height: 18px;
  }
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(230, 227, 197, 0.3);
  border-top-color: #E6E3C5;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
