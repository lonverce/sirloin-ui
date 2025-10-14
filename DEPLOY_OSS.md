# OSS 部署指南

本文档描述如何将本项目构建产物上传到对象存储（以阿里云 OSS 为例）。

## 1. 构建产物

确保已经安装依赖：

```bash
npm ci
npm run build
```

构建输出目录为 `dist/`。

## 2. 方式一：使用 ossutil 手动上传

安装 ossutil（参考官方文档）。示例：

```bash
./ossutil64 config
# 输入：Endpoint / AccessKeyId / AccessKeySecret / 输出格式
```

上传：

```bash
./ossutil64 cp -r dist/ oss://your-bucket-name/path/ --meta Cache-Control:max-age=31536000
```

可针对 `index.html` 单独设置较短缓存：

```bash
./ossutil64 cp dist/index.html oss://your-bucket-name/path/index.html --meta Cache-Control:no-cache
```

## 3. 方式二：npm script 自动化

在 `package.json` 中扩展脚本：

```jsonc
{
  "scripts": {
    "deploy:oss": "npm run build && node scripts/deploy-oss.js"
  }
}
```

编写 `scripts/deploy-oss.js`（示例骨架）：

```js
import { execSync } from 'node:child_process'
import path from 'node:path'
import fs from 'node:fs'

const distDir = path.resolve('dist')
if (!fs.existsSync(distDir)) {
  console.error('dist 目录不存在，请先运行 npm run build')
  process.exit(1)
}

const bucket = process.env.OSS_BUCKET
const prefix = process.env.OSS_PREFIX || ''
if (!bucket) {
  console.error('请设置 OSS_BUCKET 环境变量')
  process.exit(1)
}

// 递归上传示例（要求已安装并配置 ossutil64 到 PATH）
execSync(`ossutil64 cp -r ${distDir} oss://${bucket}/${prefix}`, { stdio: 'inherit' })
console.log('上传完成')
```

运行：

```bash
OSS_BUCKET=my-bucket OSS_PREFIX=frontend/ npm run deploy:oss
```

## 4. 方式三：CI/CD 集成

以 GitHub Actions 为例：

```yaml
name: Deploy

on:
  push:
    branches: [ master ]

jobs:
  build-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run build --if-present
        env:
          VITE_API_BASE_URL: http://api.sirloin.work/
      - name: Install ossutil
        run: |
          curl -L https://gosspublic.alicdn.com/ossutil/ossutil64 -o ossutil64
          chmod +x ossutil64
          ./ossutil64 config -e ${{ secrets.OSS_ENDPOINT }} -i ${{ secrets.OSS_AK }} -k ${{ secrets.OSS_SK }} -L CH -c ~/.ossutilconfig
      - name: Upload static files
        run: ./ossutil64 cp -r dist/ oss://${{ secrets.OSS_BUCKET }}/sirloin-ui/
```

## 5. 环境变量管理

| 变量 | 环境 | 说明 |
| ---- | ---- | ---- |
| VITE_API_BASE_URL | prod | API 基础地址 (http://api.sirloin.work/) |
| VITE_API_BASE_URL | dev  | 本地开发地址 (http://localhost:3000/api) |
| OSS_BUCKET | deploy | 目标 OSS Bucket 名称 |
| OSS_PREFIX | deploy | 上传路径前缀，可选 |

## 6. 缓存策略建议

- `*.js`, `*.css`, 资源文件加上长缓存（hash 文件名防止缓存击穿）
- `index.html` 使用 no-cache，保证版本切换能立即生效

## 7. 常见问题

1. 访问 404：确保已配置静态网站或 CDN 回源正确；对 SPA 需设置默认首页回退。
2. CORS 问题：后端需允许当前域名；或在 API 网关层添加允许来源。
3. 缓存未更新：检查是否 CDN/浏览器缓存命中；使用 hash 文件名避免。

## 8. 下一步可优化

- 添加自动生成 `scripts/deploy-oss.js`
- 引入 gzip / brotli 预压缩
- 集成版本号注入（基于 git commit hash）

---
如需我继续补充自动化脚本，请继续告知。
