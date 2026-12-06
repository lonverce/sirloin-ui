import { UserApi } from './generated/userApi'
import { apiConfig } from './authentication'

export const sirloinApiClient = new UserApi<string>(apiConfig)
