module.exports = {
  // 输出目录
  output: './src/api/generated',

  // 输出文件名
  name: 'api.ts',

  // 使用 axios
  httpClientType: 'axios',

  // 生成路由类型
  generateRouteTypes: true,

  // 生成响应类型
  generateResponses: true,

  // 使用联合枚举
  generateUnionEnums: true,

  // 提取响应错误类型
  extractResponseError: true,

  // 提取请求体类型
  extractRequestBody: true,

  // 提取请求参数类型
  extractRequestParams: true,

  // 提取响应体类型
  extractResponseBody: true,

  // 添加只读属性
  addReadonly: true,

  // 排序类型和路由
  sortTypes: true,
  sortRoutes: true,

  // 类型前缀和后缀
  typePrefix: '',
  typeSuffix: '',

  // 代码格式化选项
  prettier: {
    printWidth: 100,
    tabWidth: 2,
    semi: false,
    singleQuote: true,
    trailingComma: 'es5',
  },

  // 模块解析
  moduleNameIndex: 0,

  // 额外的代码生成选项
  extraTemplates: [],

  // 钩子函数 - 确保生成的代码符合规范
  hooks: {
    onCreateRoute: (routeData) => {
      // 确保所有路由都有正确的类型注解
      if (routeData.response && routeData.response.type) {
        // 确保响应类型符合 ApiResponse 格式
        routeData.response.type = routeData.response.type.replace(/^([^<]+)/, 'ApiResponse<$1>')
      }
      return routeData
    },

    onCreateRequestParams: (params) => {
      // 确保参数类型安全
      return params.map((param) => {
        if (param.type === 'any') {
          param.type = 'unknown'
        }
        return param
      })
    },

    onFormatTypeName: (typeName) => {
      // 确保类型名称符合规范
      return typeName.replace(/any/g, 'unknown')
    },
  },

  // 自定义模板
  templates: {
    // 可以在这里添加自定义模板路径
  },
}
