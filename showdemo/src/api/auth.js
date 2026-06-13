import client from './client'

export function login(username, password) {
  return client.post('/login', { username, password })
}

export function getHome() {
  return client.get('/backhome')
}
