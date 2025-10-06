// API 配置和客户端
export { api as httpClient, apiClient as httpClientInstance, createApiClient } from './config'
export type { ApiConfig } from './config'

// 新的 API 客户端（集成生成的 API）
export { api as sirloinApi, sirloinApiClient as apiClient, ApiClient } from './apiClient'

// 默认导出生成的API客户端
export { api } from './apiClient'

// API 类型定义
export * from './types'

// 生成的 API 类型和接口（只导出 Api 类和特定类型）
export { Api } from './generated/api'

// 重新导出常用类型（防止命名冲突）
export type {
  // 账户相关
  SirloinAccountsSirloinAccountDto as Account,

  // 用户相关
  SirloinUsersSirloinUserDto as User,

  // 会话相关
  SirloinSessionsSirloinSessionDto as Session,
  SirloinSessionsCreateSessionByUserRequest as CreateSessionByUserRequest,
  SirloinSessionsSessionVerifyRequest as SessionVerifyRequest,
  SirloinSessionsSirloinSessionVerifyResult as SessionVerifyResult,

  // 安排相关
  SirloinArrangementsArrangementDto as Arrangement,
  SirloinArrangementsArrangementListDto as ArrangementListItem,
  SirloinArrangementsUpdateArrangementRequest as UpdateArrangementRequest,
} from './generated/api'
