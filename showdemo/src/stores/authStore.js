import { ref, computed } from 'vue'

const token = ref(localStorage.getItem('token') || '')
const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))

const isLoggedIn = computed(() => !!token.value)

function setAuth(authToken, authUser) {
  token.value = authToken
  user.value = authUser
  localStorage.setItem('token', authToken)
  localStorage.setItem('user', JSON.stringify(authUser))
}

function clearAuth() {
  token.value = ''
  user.value = null
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

function getToken() {
  return token.value
}

export function useAuthStore() {
  return {
    token,
    user,
    isLoggedIn,
    setAuth,
    clearAuth,
    getToken
  }
}
