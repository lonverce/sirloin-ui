#!/usr/bin/env node

/**
 * API 代码生成后处理脚本
 * 确保生成的代码符合项目规范
 */

const fs = require('fs')
const path = require('path')

// 配置
const CONFIG = {
  generatedApiPath: './src/api/generated/api.ts',
  backupPath: './src/api/generated/api.backup.ts',
}

/**
 * 读取文件内容
 */
function readFile(filePath) {
  try {
    return fs.readFileSync(filePath, 'utf-8')
  } catch (error) {
    console.error(`无法读取文件 ${filePath}:`, error.message)
    return null
  }
}

/**
 * 写入文件内容
 */
function writeFile(filePath, content) {
  try {
    // 确保目录存在
    const dir = path.dirname(filePath)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }

    fs.writeFileSync(filePath, content, 'utf-8')
    return true
  } catch (error) {
    console.error(`无法写入文件 ${filePath}:`, error.message)
    return false
  }
}

/**
 * 处理 API 代码规范化
 */
function processApiCode(content) {
  let processedContent = content

  // 1. 替换所有 any 类型为 unknown
  processedContent = processedContent.replace(/:\s*any\b/g, ': unknown')
  processedContent = processedContent.replace(/\bany\[\]/g, 'unknown[]')
  processedContent = processedContent.replace(/Record<string,\s*any>/g, 'Record<string, unknown>')

  // 2. 确保正确的导入语句
  if (!processedContent.includes('import type {') && processedContent.includes('import {')) {
    processedContent = processedContent.replace(
      /import \{ ([^}]+) \} from 'axios'/g,
      "import type { $1 } from 'axios'",
    )
  }

  // 3. 添加 ESLint 禁用注释（如果还没有）
  if (!processedContent.includes('/* eslint-disable */')) {
    processedContent = '/* eslint-disable */\n' + processedContent
  }

  // 4. 确保 TypeScript 严格检查禁用
  if (!processedContent.includes('// @ts-nocheck')) {
    processedContent = processedContent.replace(
      '/* eslint-disable */',
      '/* eslint-disable */\n/* tslint:disable */\n// @ts-nocheck',
    )
  }

  // 5. 添加生成文件标识注释
  const generatedComment = `/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */`

  if (!processedContent.includes('THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API')) {
    processedContent = processedContent.replace(
      '// @ts-nocheck',
      `// @ts-nocheck\n${generatedComment}`,
    )
  }

  // 6. 确保响应类型正确
  processedContent = processedContent.replace(
    /export type ResponseBody = ([^;]+);/g,
    'export type ResponseBody = $1;',
  )

  // 7. 处理联合类型中的 any
  processedContent = processedContent.replace(/\|\s*any\b/g, '| unknown')

  return processedContent
}

/**
 * 验证生成的代码
 */
function validateGeneratedCode(content) {
  const issues = []

  // 检查是否还有 any 类型（除了注释中的）
  const anyMatches = content.match(/(?<!\/\*[\s\S]*?)(?<!\/\/.*):\s*any\b(?![\s\S]*?\*\/)/g)
  if (anyMatches && anyMatches.length > 0) {
    issues.push(`发现 ${anyMatches.length} 个未处理的 any 类型`)
  }

  // 检查是否有正确的 ESLint 禁用注释
  if (!content.includes('/* eslint-disable */')) {
    issues.push('缺少 ESLint 禁用注释')
  }

  // 检查是否有正确的 TypeScript 检查禁用
  if (!content.includes('// @ts-nocheck')) {
    issues.push('缺少 TypeScript 检查禁用注释')
  }

  return issues
}

/**
 * 主处理函数
 */
function main() {
  console.log('🚀 开始 API 代码后处理...')

  // 读取生成的 API 文件
  const originalContent = readFile(CONFIG.generatedApiPath)
  if (!originalContent) {
    console.error('❌ 无法读取生成的 API 文件')
    process.exit(1)
  }

  // 创建备份
  if (writeFile(CONFIG.backupPath, originalContent)) {
    console.log('✅ 已创建原始文件备份')
  }

  // 处理代码
  console.log('🔧 正在处理代码规范化...')
  const processedContent = processApiCode(originalContent)

  // 验证处理后的代码
  console.log('🔍 正在验证处理后的代码...')
  const issues = validateGeneratedCode(processedContent)

  if (issues.length > 0) {
    console.warn('⚠️  代码验证发现问题:')
    issues.forEach((issue) => console.warn(`   - ${issue}`))
  } else {
    console.log('✅ 代码验证通过')
  }

  // 写入处理后的内容
  if (writeFile(CONFIG.generatedApiPath, processedContent)) {
    console.log('✅ API 代码处理完成')

    // 统计信息
    const originalLines = originalContent.split('\n').length
    const processedLines = processedContent.split('\n').length
    console.log(`📊 统计: ${originalLines} → ${processedLines} 行`)

    if (issues.length === 0) {
      console.log('🎉 所有代码规范检查通过!')
    }
  } else {
    console.error('❌ 无法写入处理后的 API 文件')
    process.exit(1)
  }
}

// 运行脚本
if (require.main === module) {
  main()
}

module.exports = {
  processApiCode,
  validateGeneratedCode,
}
