# HTTP 客户端和 Swagger API 生成使用说明

## 🚀 概述

本项目已集成了完整的 HTTP 客户端解决方案，支持从 Swagger 规范自动生成 TypeScript API 接口代码。

## 📦 已安装的包

### 生产依赖

- **axios**: 强大的 HTTP 客户端库
- **@mdi/font**: Material Design Icons（用于 UI 展示）

### 开发依赖

- **swagger-typescript-api**: 从 Swagger/OpenAPI 规范生成 TypeScript API 代码

## ⚙️ 配置文件

### 环境变量 (.env)

```env
# API 配置
VITE_API_BASE_URL=http://localhost:3000/api
VITE_SWAGGER_URL=http://localhost:3000/api/swagger.json

# 应用配置
VITE_APP_NAME=Sirloin UI
VITE_APP_VERSION=1.0.0
```

### API 配置 (src/api/config.ts)

- 创建和配置 axios 实例
- 请求/响应拦截器
- 认证 token 自动添加
- 错误统一处理

## 🛠️ 使用方法

### 1. 从 Swagger.json 生成 API 代码

#### 方法一：从本地文件生成

```bash
# 1. 将 swagger.json 文件放在项目根目录
# 2. 运行生成命令
npm run api:generate
```

#### 方法二：从 URL 生成

```bash
# 设置 Swagger URL 并生成
SWAGGER_URL=http://your-api.com/swagger.json npm run api:generate-from-url
```

#### 方法三：直接使用命令

```bash
# 自定义生成命令
swagger-typescript-api -p http://your-api.com/swagger.json -o ./src/api/generated -n api.ts --axios --route-types --responses --union-enums
```

### 2. 使用生成的 API 代码

```typescript
// 导入生成的 API
import { Api } from '@/api/generated/api'
import { apiClient } from '@/api/config'

// 创建 API 实例
const api = new Api({}, apiClient.defaults.baseURL, apiClient)

// 使用 API
const users = await api.users.getUsers()
const user = await api.users.getUserById(1)
```

### 3. 使用预置的服务类

```vue
<script setup lang="ts">
import { userService } from '@/api'
import { ref } from 'vue'

const users = ref([])
const loading = ref(false)

const fetchUsers = async () => {
  loading.value = true
  try {
    const response = await userService.getUsers({ page: 1, pageSize: 10 })
    users.value = response.data.list
  } catch (error) {
    console.error('获取用户失败:', error)
  } finally {
    loading.value = false
  }
}
</script>
```

### 4. 自定义服务类

继承 BaseApiService 创建自定义服务：

```typescript
import { BaseApiService } from '@/api/services/baseService'

interface Product {
  id: number
  name: string
  price: number
  // ... 其他字段
}

class ProductService extends BaseApiService<Product> {
  protected basePath = '/products'

  // 自定义方法
  async getPopularProducts() {
    const response = await api.get(`${this.basePath}/popular`)
    return response.data
  }
}

export const productService = new ProductService()
```

## 🔧 API 配置选项

### 创建自定义 API 客户端

```typescript
import { createApiClient } from '@/api/config'

const customClient = createApiClient({
  baseURL: 'https://api.example.com',
  timeout: 15000,
  headers: {
    'X-Custom-Header': 'value',
  },
})
```

### 拦截器自定义

```typescript
import { apiClient } from '@/api/config'

// 添加请求拦截器
apiClient.interceptors.request.use(
  (config) => {
    // 添加自定义逻辑
    return config
  },
  (error) => Promise.reject(error),
)

// 添加响应拦截器
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // 自定义错误处理
    return Promise.reject(error)
  },
)
```

## 📝 NPM 脚本

| 命令                            | 描述                                 |
| ------------------------------- | ------------------------------------ |
| `npm run api:generate`          | 从项目根目录的 swagger.json 生成 API |
| `npm run api:generate-from-url` | 从环境变量 SWAGGER_URL 生成 API      |
| `npm run api:clean`             | 清理生成的 API 文件                  |

## 🎯 最佳实践

### 1. 类型安全

- 始终使用 TypeScript 类型
- 为 API 响应定义接口
- 使用生成的类型定义

### 2. 错误处理

```typescript
import { ApiUtils } from '@/api'

try {
  const result = await userService.getUsers()
  // 处理成功
} catch (error) {
  const errorMessage = ApiUtils.handleError(error)
  // 显示错误信息
}
```

### 3. 请求去重和缓存

```typescript
import { ref } from 'vue'

const cache = new Map()

const fetchWithCache = async (key: string, fetcher: () => Promise<any>) => {
  if (cache.has(key)) {
    return cache.get(key)
  }

  const result = await fetcher()
  cache.set(key, result)
  return result
}
```

### 4. 统一状态管理

```typescript
// stores/api.ts
import { defineStore } from 'pinia'

export const useApiStore = defineStore('api', () => {
  const loading = ref(false)
  const error = ref('')

  const handleApiCall = async (apiCall: () => Promise<any>) => {
    loading.value = true
    error.value = ''

    try {
      const result = await apiCall()
      return result
    } catch (err) {
      error.value = ApiUtils.handleError(err)
      throw err
    } finally {
      loading.value = false
    }
  }

  return { loading, error, handleApiCall }
})
```

## 🔄 更新 API

当后端 API 发生变化时：

1. 获取最新的 swagger.json
2. 运行 `npm run api:clean` 清理旧文件
3. 运行 `npm run api:generate` 生成新代码
4. 检查并更新相关的服务类和组件

## 🚨 注意事项

1. **版本兼容性**: 确保 swagger.json 符合 OpenAPI 3.0 规范
2. **认证处理**: token 会自动添加到请求头，确保正确设置
3. **CORS**: 开发环境需要正确配置跨域
4. **环境变量**: 生产环境记得设置正确的 API 基础 URL

## 📚 相关资源

- [Axios 文档](https://axios-http.com/)
- [swagger-typescript-api 文档](https://github.com/acacode/swagger-typescript-api)
- [Vue 3 文档](https://vuejs.org/)
- [Vuetify 文档](https://vuetifyjs.com/)
