<script setup lang="ts">
import { computed, h, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { adminApiClient } from '@/api/adminApiClient'
import type {
  SirloinAccountDto,
  SirloinAdminUserListItemDto,
  SirloinCreateUserRequest,
} from '@/api/generated/adminApi'
import AccountStatus from '@/components/admin/AccountStatus.vue'
import AdminUserDetails from '@/components/admin/AdminUserDetails.vue'
import AdminUserCreate from '@/components/admin/AdminUserCreate.vue'
import ErrorAlert from '@/components/ErrorAlert.vue'
import { useDrawerStore } from '@/stores/drawer'

const route = useRoute()
const router = useRouter()
const drawer = useDrawerStore()
const pageSize = 20
const page = computed(() => {
  const raw = route.query.page
  const value = typeof raw === 'string' ? Number(raw) : 0
  const maxPage = Math.floor(2_147_483_647 / pageSize) + 1
  return Number.isInteger(value) && value > 0 && value <= maxPage ? value : 1
})
const users = ref<SirloinAdminUserListItemDto[]>([])
const accountUpdates = new Map<string, SirloinAccountDto | null>()
const totalCount = ref(0)
const pageCount = computed(() => Math.max(1, Math.ceil(totalCount.value / pageSize)))
const loading = ref(true)
const error = ref<unknown>(null)
const revision = ref(0)
const userCreated = ref(false)
const heading = ref<HTMLElement | null>(null)
let focusOnClose: HTMLElement | null = null
let listNeedsRefresh = false
let active = true

function pageQuery(targetPage: number) {
  return { page: targetPage === 1 ? undefined : String(targetPage) }
}

function listLocation(targetPage = page.value) {
  return { name: 'admin-users', query: pageQuery(targetPage) }
}

function dismiss() {
  void router.replace(listLocation())
}

async function createUser(data: SirloinCreateUserRequest) {
  const submittingDrawer = drawer.content
  await adminApiClient.adminApi.createUsers(data)
  if (!active) return

  const previousPage = page.value
  if (route.name === 'admin-user-new' && drawer.content === submittingDrawer) {
    await router.replace(listLocation(1))
  }
  if (!active) return
  userCreated.value = true
  if (page.value === previousPage) revision.value++
}

function updateAccount(userId: string, account: SirloinAccountDto | null) {
  listNeedsRefresh = true
  accountUpdates.set(userId, account)
  users.value = users.value.map((user) => (user.id === userId ? { ...user, account } : user))
}

watch(
  [page, revision],
  async ([selectedPage], _, onCleanup) => {
    const controller = new AbortController()
    onCleanup(() => controller.abort())
    const { signal } = controller
    users.value = []
    error.value = null
    loading.value = true
    accountUpdates.clear()
    try {
      const result = await adminApiClient.adminApi.getUsers(
        {
          skipCount: (selectedPage - 1) * pageSize,
          maxResultCount: pageSize,
        },
        { signal },
      )

      if (signal.aborted) return
      totalCount.value = result.totalCount ?? 0
      users.value = (result.items ?? []).map((user) => {
        if (!user.id || !accountUpdates.has(user.id)) return user
        return { ...user, account: accountUpdates.get(user.id) ?? null }
      })
    } catch (cause) {
      if (!signal.aborted) error.value = cause
    } finally {
      if (!signal.aborted) loading.value = false
    }
  },
  { immediate: true },
)

watch(
  [() => route.name, () => route.params.id],
  async ([name, id]) => {
    if (name === 'admin-user-new' || (name === 'admin-user-detail' && typeof id === 'string')) {
      if (!drawer.isOpen && document.activeElement instanceof HTMLElement) {
        focusOnClose = document.activeElement
      }
      if (name === 'admin-user-new') {
        drawer.open(h(AdminUserCreate, { onDismiss: dismiss, createUser }))
      } else {
        drawer.open(
          h(AdminUserDetails, {
            key: String(id),
            userId: String(id),
            onDismiss: dismiss,
            onAccountUpdated: updateAccount,
          }),
        )
      }
    } else if (drawer.content) {
      drawer.close()
      const previousFocus = focusOnClose
      const shouldRefresh = listNeedsRefresh
      listNeedsRefresh = false
      focusOnClose = null
      if (name === 'admin-users') {
        if (shouldRefresh) revision.value++
        await nextTick()
        if (!active || route.name !== 'admin-users') return
        const target =
          previousFocus && previousFocus !== document.body && previousFocus.isConnected
            ? previousFocus
            : heading.value
        target?.focus()
      }
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  active = false
  drawer.close()
})
</script>

<template>
  <div class="admin-users">
    <v-card variant="tonal" color="transparent">
      <template #title>
        <h1 ref="heading" class="text-h5 text-primary" tabindex="-1">用户管理</h1>
      </template>
      <template #append>
        <v-btn
          :to="{ name: 'admin-user-new', query: pageQuery(page) }"
          prepend-icon="mdi-account-plus-outline"
          color="secondary"
          variant="flat"
        >
          新建用户
        </v-btn>
      </template>
    </v-card>

    <v-divider class="my-4" />
    <v-alert
      v-model="userCreated"
      type="success"
      variant="tonal"
      class="mb-4"
      closable
      role="status"
    >
      用户已创建，可以使用开户邮箱登录。
    </v-alert>

    <v-progress-linear v-if="loading" indeterminate color="primary" aria-label="正在读取用户" />

    <template v-else-if="error">
      <ErrorAlert :error="error" />
      <v-btn color="primary" variant="tonal" @click="revision++">重试</v-btn>
    </template>

    <v-empty-state
      v-else-if="!users.length"
      icon="mdi-account-search-outline"
      title="当前页没有用户"
    />

    <div v-else class="user-grid">
      <v-card
        v-for="(user, index) in users"
        :key="user.id ?? index"
        rounded="lg"
        class="d-flex flex-column"
      >
        <div class="d-flex align-start justify-space-between flex-wrap ga-2 pa-4 pb-0">
          <h2 class="user-name text-subtitle-1 text-primary font-weight-medium">
            {{ user.displayName || '未填写昵称' }}
          </h2>
          <AccountStatus :account="user.account" />
        </div>
        <v-card-text class="flex-grow-1">
          <dl class="user-fields">
            <dt>中智员工账号</dt>
            <dd>{{ user.staffAccount || '未填写' }}</dd>
            <dt>账户名</dt>
            <dd>{{ user.account?.name || '—' }}</dd>
            <dt>邮箱</dt>
            <dd>{{ user.account?.emailAddress || '—' }}</dd>
          </dl>
        </v-card-text>
        <v-card-actions v-if="user.id" class="justify-end">
          <v-btn
            :to="{ name: 'admin-user-detail', params: { id: user.id }, query: pageQuery(page) }"
            :aria-label="`查看${user.displayName || '此用户'}的详情`"
            color="primary"
            variant="text"
            prepend-icon="mdi-card-account-details-outline"
          >
            查看详情
          </v-btn>
        </v-card-actions>
      </v-card>
    </div>

    <div v-if="!error && (totalCount > 0 || page > 1)" class="d-flex flex-column align-center mt-4">
      <p class="text-body-2 text-medium-emphasis">共 {{ totalCount }} 位用户 · 第 {{ page }} 页</p>
      <v-btn
        v-if="page > pageCount && !loading"
        :to="listLocation(1)"
        variant="text"
        color="primary"
      >
        返回第一页
      </v-btn>
      <v-pagination
        v-else-if="page <= pageCount"
        :model-value="page"
        :length="pageCount"
        :total-visible="3"
        :disabled="loading"
        density="comfortable"
        aria-label="用户列表分页"
        previous-aria-label="上一页"
        next-aria-label="下一页"
        page-aria-label="前往第 {0} 页"
        current-page-aria-label="当前第 {0} 页"
        @update:model-value="router.push(listLocation($event))"
      />
    </div>
  </div>
</template>

<style scoped>
.user-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
  gap: 8px;
}

.user-name,
.user-fields {
  overflow-wrap: anywhere;
  min-width: 0;
}

.user-fields {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 4px 12px;
}

.user-fields dt {
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}

@media (width < 600px) {
  .user-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (min-width: 1024px) {
  .admin-users {
    margin-inline: 2rem;
  }
}

@media (min-width: 1800px) {
  .admin-users {
    margin-inline: 10rem;
  }
}
</style>
