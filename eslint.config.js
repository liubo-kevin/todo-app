import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

// ESLint 配置 — 用于代码规范检查和自动修复
export default defineConfig([
  globalIgnores(['dist']), // 忽略构建输出目录
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,              // ESLint 推荐规则
      reactHooks.configs.flat.recommended, // React Hooks 规则
      reactRefresh.configs.vite,           // React Refresh（热更新）规则
    ],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  {
    // 测试文件使用 vitest 环境
    files: ['src/test/**'],
    languageOptions: {
      globals: { ...globals.browser, vi: true, describe: true, it: true, expect: true, beforeEach: true },
    },
  },
])
