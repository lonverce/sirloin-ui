/**
 * API 生成代码的 ESLint 配置
 * 这个配置确保生成的代码符合项目规范
 */

module.exports = {
  // 覆盖 src/api/generated 目录下的文件
  overrides: [
    {
      files: ['src/api/generated/**/*.ts'],
      rules: {
        // 禁用一些对生成代码不适用的规则
        '@typescript-eslint/no-explicit-any': 'error', // 仍然要求避免 any
        '@typescript-eslint/no-unused-vars': 'off',
        '@typescript-eslint/ban-types': 'off',
        '@typescript-eslint/no-empty-interface': 'off',
        '@typescript-eslint/no-namespace': 'off',
        'prefer-const': 'off',
        'no-var': 'off',

        // 确保类型安全
        '@typescript-eslint/no-unsafe-assignment': 'error',
        '@typescript-eslint/no-unsafe-member-access': 'error',
        '@typescript-eslint/no-unsafe-call': 'error',
        '@typescript-eslint/no-unsafe-return': 'error',

        // 代码风格
        'prettier/prettier': 'error',
      },
      parser: '@typescript-eslint/parser',
      parserOptions: {
        ecmaVersion: 2020,
        sourceType: 'module',
        project: './tsconfig.json',
      },
    },
  ],
}
