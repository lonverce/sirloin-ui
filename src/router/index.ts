import { createRouter, createWebHistory, type RouteLocationNormalized } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useAdminAuthStore } from '@/stores/adminAuth'

export type AuthScope = 'user' | 'admin'

declare module 'vue-router' {
  interface RouteMeta {
    authScope?: AuthScope
    title?: string
  }
}

const adminUsersView = () => import('../views/AdminUsersView.vue')
const adminMeta = { authScope: 'admin', title: '用户管理' } as const

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('../views/LoginView.vue'),
      meta: { title: '登录' },
    },
    {
      path: '/',
      name: 'arrangements',
      component: () => import('../views/ArrangementListView.vue'),
      meta: { authScope: 'user' },
    },
    {
      path: '/admin',
      redirect: { name: 'admin-users' },
    },
    {
      path: '/admin/users',
      name: 'admin-users',
      component: adminUsersView,
      meta: adminMeta,
      children: [
        { path: 'new', name: 'admin-user-new', component: {} },
        { path: ':id', name: 'admin-user-detail', component: {} },
      ],
    },
    {
      path: '/admin/:pathMatch(.*)*',
      name: 'admin-not-found',
      component: () => import('../views/NotFound.vue'),
      meta: adminMeta,
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      component: () => import('../views/NotFound.vue'),
      meta: { authScope: 'user' },
    },
  ],
})

export function loginLocation(scope: AuthScope, redirect?: string) {
  return {
    name: 'login',
    query: { entry: scope === 'admin' ? 'admin' : undefined, redirect },
  }
}

export function signInDestination(scope: AuthScope, redirect: unknown) {
  if (typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')) {
    const target = router.resolve(redirect)
    if (
      target.name &&
      target.name !== 'NotFound' &&
      target.name !== 'admin-not-found' &&
      target.meta.authScope === scope
    ) {
      return target.fullPath
    }
  }
  return { name: scope === 'admin' ? 'admin-users' : 'arrangements' }
}

function redirectExpiredSession(scope: AuthScope) {
  const current = router.currentRoute.value
  if (current.meta.authScope === scope) {
    void router.replace(loginLocation(scope, current.fullPath))
  }
}

function protectRoute(to: RouteLocationNormalized) {
  const userAuth = useAuthStore()
  const adminAuth = useAdminAuthStore()
  userAuth.setInvalidationHandler(() => redirectExpiredSession('user'))
  adminAuth.setInvalidationHandler(() => redirectExpiredSession('admin'))

  const scope = to.meta.authScope
  if (scope && !(scope === 'admin' ? adminAuth : userAuth).initAuth()) {
    return loginLocation(scope, to.fullPath)
  }
  if (to.name === 'login' && (to.query.entry === 'admin' || to.query.redirect)) {
    const entry = to.query.entry === 'admin' ? 'admin' : 'user'
    if ((entry === 'admin' ? adminAuth : userAuth).initAuth()) {
      return signInDestination(entry, to.query.redirect)
    }
  }

  document.title = to.meta.title
    ? `${to.meta.title} - ${import.meta.env.VITE_APP_NAME}`
    : import.meta.env.VITE_APP_NAME
}

router.beforeEach(protectRoute)

export default router
