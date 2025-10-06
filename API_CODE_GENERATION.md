# API 代码生成规范指南

本文档说明了如何确保每次 Swagger 代码生成都能产生符合项目规范的代码。

## 🎯 规范目标

- ❌ 禁止使用 `any` 类型，使用 `unknown` 替代
- ✅ 确保类型安全和 TypeScript 严格检查
- ✅ 遵循 ESLint 和 Prettier 代码格式规范
- ✅ 生成的代码具有正确的类型注解
- ✅ 包含必要的错误处理和响应类型

## 📋 使用方法

### 1. 从本地 Swagger 文件生成

```bash
npm run api:generate
```

### 2. 从远程 URL 生成

```bash
# 设置环境变量
export SWAGGER_URL="http://your-api.com/swagger.json"
npm run api:generate-from-url
```

### 3. 仅后处理现有代码

```bash
npm run api:post-process
```

### 4. 验证生成的代码质量

```bash
npm run api:validate
```

## 🔧 自动化流程

每次运行 `api:generate` 时，系统会自动执行以下步骤：

1. **代码生成**: 使用 `swagger-typescript-api` 生成基础代码
2. **后处理**: 运行 `post-generate.js` 脚本进行规范化
3. **质量验证**: 运行 `validate-api.js` 脚本进行质量检查

### 生成参数说明

```bash
swagger-typescript-api generate \\
  -p ./swagger.json \\                    # Swagger 文件路径
  -o ./src/api/generated \\               # 输出目录
  -n api.ts \\                           # 输出文件名
  --axios \\                             # 使用 axios 客户端
  --route-types \\                       # 生成路由类型
  --responses \\                         # 生成响应类型
  --union-enums \\                       # 使用联合枚举
  --extract-request-body \\              # 提取请求体类型
  --extract-response-body \\             # 提取响应体类型
  --extract-response-error \\            # 提取响应错误类型
  --add-readonly \\                      # 添加只读属性
  --sort-types \\                        # 排序类型
  --sort-routes \\                       # 排序路由
  --clean-output                         # 清理输出目录
```

## 📁 文件结构

```
src/api/
├── generated/
│   ├── api.ts                 # 生成的 API 代码
│   ├── api.backup.ts          # 原始备份文件
│   └── quality-report.json    # 质量检查报告
├── services/
│   └── baseService.ts         # 基础服务类
├── config.ts                  # API 配置
├── types.ts                   # 通用类型
└── index.ts                   # 统一导出

scripts/
├── post-generate.js           # 后处理脚本
└── validate-api.js           # 验证脚本

swagger-codegen.config.js      # Swagger 生成配置
.eslintrc.generated.js         # 生成代码 ESLint 配置
```

## 🛠️ 配置文件

### swagger-codegen.config.js

配置了代码生成的各种选项，包括：

- 类型安全设置
- 代码格式化规则
- 自定义钩子函数
- 模板自定义选项

### .eslintrc.generated.js

专门为生成的 API 代码配置的 ESLint 规则：

- 禁止 `any` 类型
- 强制类型安全检查
- 代码风格规范

## 🔍 质量检查

### 自动检查项目

1. **类型安全检查**
   - 检测并替换所有 `any` 类型
   - 验证类型断言的安全性
   - 确保响应类型正确

2. **代码规范检查**
   - ESLint 规则验证
   - Prettier 格式化检查
   - TypeScript 编译检查

3. **必要注释检查**
   - ESLint 禁用注释
   - TypeScript 检查禁用
   - 生成文件标识注释

### 质量报告

每次验证后会生成 `quality-report.json`，包含：

```json
{
  "timestamp": "2024-01-01T00:00:00.000Z",
  "file": "./src/api/generated/api.ts",
  "checks": {
    "eslint": { "success": true, "output": "..." },
    "typescript": { "success": true, "output": "..." },
    "codeQuality": { "success": true, "issues": [] }
  },
  "overall": true
}
```

## 🚨 常见问题解决

### 1. any 类型错误

**问题**: 生成的代码包含 `any` 类型

**解决**: 后处理脚本会自动将 `any` 替换为 `unknown`，如果仍有问题，检查：

- Swagger 文档是否正确定义了类型
- 后处理脚本是否正常运行

### 2. ESLint 检查失败

**问题**: 生成的代码不符合 ESLint 规则

**解决**:

```bash
# 手动运行后处理
npm run api:post-process

# 手动格式化代码
npm run format
```

### 3. TypeScript 编译错误

**问题**: 生成的代码无法通过 TypeScript 检查

**解决**:

```bash
# 检查类型错误
npm run type-check

# 手动验证 API 代码
npm run api:validate
```

## 📝 最佳实践

### 1. 定期更新 Swagger 文档

确保 Swagger 文档始终是最新的，包含完整的类型定义。

### 2. 运行完整验证

每次生成后运行完整验证：

```bash
npm run api:generate && npm run api:validate
```

### 3. 检查质量报告

查看生成的质量报告，确保所有检查都通过。

### 4. 版本控制

- 提交生成的 API 代码到版本控制
- 不要提交备份文件和质量报告
- 在 `.gitignore` 中排除临时文件

### 5. CI/CD 集成

在 CI/CD 流程中集成 API 代码验证：

```yaml
# .github/workflows/api-validation.yml
- name: Validate API Code
  run: |
    npm run api:generate
    npm run api:validate
```

## 📚 相关文档

- [swagger-typescript-api 官方文档](https://github.com/acacode/swagger-typescript-api)
- [项目 TypeScript 规范](./docs/typescript-guide.md)
- [API 服务架构文档](./docs/api-architecture.md)

---

**注意**: 本文档描述的配置确保每次 Swagger 代码生成都能产生符合项目规范的代码。如有问题，请查看质量报告或联系开发团队。
