import { defineStore } from 'pinia'
import { adminApiClient } from '@/api/adminApiClient'
import { createSessionAuth, readCachedAuth, type SessionAuthData } from './sessionAuth'

const storageKey = 'sirloin.admin.auth'

export const useAdminAuthStore = defineStore('admin-auth', () =>
  createSessionAuth(
    'Admin',
    adminApiClient,
    adminApiClient.adminApi,
    readCachedAuth<SessionAuthData>(storageKey),
    (data) => localStorage.setItem(storageKey, JSON.stringify(data)),
    (expectedToken) => {
      if (readCachedAuth<SessionAuthData>(storageKey)?.token === expectedToken) {
        localStorage.removeItem(storageKey)
      }
    },
  ),
)
