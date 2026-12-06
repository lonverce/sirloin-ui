import { AdminApi } from './generated/adminApi'
import { apiConfig } from './authentication'

export const adminApiClient = new AdminApi<string>(apiConfig)
