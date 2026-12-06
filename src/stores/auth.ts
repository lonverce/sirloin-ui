import { defineStore } from 'pinia'
import { apiClient } from '@/api'
import { createSessionAuth, readCachedAuth } from './sessionAuth'
import type { SirloinSessionDto, SirloinUserDto } from '@/api/generated/userApi'

export const useAuthStore = defineStore('auth', () => {
  const token = localStorage.getItem('auth_token')
  const session = readCachedAuth<SirloinSessionDto>('auth_session')
  const user = readCachedAuth<SirloinUserDto>('auth_user')

  return createSessionAuth(
    'User',
    apiClient,
    apiClient.userApi,
    token && session ? { token, session, user } : null,
    (data) => {
      localStorage.setItem('auth_token', data.token)
      localStorage.setItem('auth_session', JSON.stringify(data.session))
      localStorage.setItem('auth_user', JSON.stringify(data.user))
    },
    (expectedToken) => {
      if (localStorage.getItem('auth_token') !== expectedToken) return
      localStorage.removeItem('auth_token')
      localStorage.removeItem('auth_session')
      localStorage.removeItem('auth_user')
    },
  )
})
