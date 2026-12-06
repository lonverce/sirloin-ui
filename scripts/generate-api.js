import { generateApi } from 'swagger-typescript-api'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// 项目根目录
const projectRoot = path.resolve(__dirname, '..')
const outputDir = path.join(projectRoot, 'src', 'api', 'generated')
const target = process.argv[2] ?? 'user'
const apiNames = { user: 'UserApi', admin: 'AdminApi' }
if (target !== 'user' && target !== 'admin') {
  throw new Error(`Unknown API target: ${target}`)
}
console.log(`Generate API to : ${outputDir}`)

// ensure output directory exists
import fs from 'fs'
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true })
  console.log(`Created output directory: ${outputDir}`)
}

await generateApi({
  url: `http://localhost:44370/swagger/${target}-api/swagger.json`,
  output: outputDir,
  fileName: `${target}Api.ts`,
  apiClassName: apiNames[target],
  httpClientType: 'axios',
  generateRouteTypes: false,
  generateResponses: false,
  generateUnionEnums: true,
  generateClient: true,
  extractRequestBody: false,
  extractResponseBody: false,
  extractResponseError: false,
  unwrapResponseData: true,
  addReadonly: true,
  sortTypes: true,
  sortRoutes: true,
  cleanOutput: false,
  hooks: {
    onFormatRouteName: (routeInfo) => {
      /**
       * routeInfo 示例：
       * {
       *   method: 'get',
       *   route: '/users/{id}/roles',
       *   originalPath: '/users/{id}/roles',
       *   ... 其他字段
       * }
       */
      const httpMethod = (routeInfo.method || '').toLowerCase()
      const rawPath = routeInfo.route || ''
      // 1. 拆分路径段
      const segments = rawPath
        .split('/')
        .filter(Boolean)
        .map((s) => s.replace(/\{|\}/g, '')) // 去掉 {param}

      // 3. 标识业务主资源（第一个非参数段）
      const resourceSegments = segments.slice(1).filter((s) => !rawPath.includes(`{${s}}`))

      // 简单判断动作（可按需扩展更复杂逻辑）
      const verbMap = {
        get: 'get',
        post: 'create',
        put: 'update',
        patch: 'patch',
        delete: 'delete',
      }

      // 特殊：嵌套 + POST 往往表示“添加子资源”
      // 例如 /users/{id}/roles POST -> addUserRole
      if (httpMethod === 'post' && segments.length > 2) {
        // 最后一个非参数段作为子资源
        const last = segments[segments.length - 1]
        if (!rawPath.includes(`{${last}}`)) {
          return (
            'add' + capitalize(resourceSegments.slice(0, 1).join('')) + singular(capitalize(last))
          )
        }
      }

      // 构造核心资源名（主资源+可能的子资源）
      let core = resourceSegments.map(capitalize).join('')
      if (!core) {
        core = 'Request'
      }

      // 拼接参数修饰（ByXxx...）
      let byPart = ''
      const paramNames = segments.filter((s) => rawPath.includes(`{${s}}`))
      if (paramNames.length) {
        byPart = 'By' + paramNames.map(capitalize).join('And')
      }

      // 选择动词
      const verb = verbMap[httpMethod] || httpMethod

      // 如果是 GET 并且无参数且资源名复数 -> getUsers 这种就保留
      // 如果是 GET + 有参数 -> getUserById
      // 如果是 DELETE + 有子资源参数 -> deleteUserRoleByRoleId
      // 已在通用逻辑覆盖

      return verb + core + byPart
    },
  },
})

function capitalize(str) {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

function singular(word) {
  // Very basic English plural to singular conversion
  if (!word) return word
  if (word.endsWith('ies')) {
    return word.slice(0, -3) + 'y'
  }
  if (word.endsWith('ses') || word.endsWith('xes') || word.endsWith('zes')) {
    return word.slice(0, -2)
  }
  if (word.endsWith('s') && !word.endsWith('ss')) {
    return word.slice(0, -1)
  }
  return word
}
