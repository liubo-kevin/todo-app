# Issue #1 — 代码审查：todo-app 存在的若干问题

> 链接：https://github.com/liubo-kevin/todo-app/issues/1
> 创建时间：2026-06-23

---

## 📋 概述

在对 todo-app 进行代码审查后，发现以下若干问题，涵盖 Bug、代码质量、用户体验、性能、可维护性等方面。

---

## 🐛 Bug / 功能性缺陷

### 1. 进度条流光动画（shimmer）未生效

- **文件**: `src/index.css` / `src/components/ProgressBar.jsx:34`
- **描述**: `ProgressBar` 组件中使用了 CSS 类 `animate-shimmer`，但在 `index.css` 中虽然定义了 `@keyframes shimmer`，却**没有定义对应的 `.animate-shimmer` 工具类**（对比 `.animate-float-1` 等都有显式定义），也没有在 Tailwind `@theme` 中注册 `--animate-shimmer`。由于 Tailwind v4 不会自动为任意 `@keyframes` 生成工具类，导致流光动画效果实际不生效。
- **影响**: 进度条上的流光装饰效果缺失。
- **修复建议**: 在 CSS 中添加 `.animate-shimmer { animation: shimmer 3s linear infinite; }`，或在 `@theme` 中添加 `--animate-shimmer: shimmer 3s linear infinite;`。

### 2. `FilterBar` 组件接收未使用的 `categories` 属性

- **文件**: `src/App.jsx:94` → `src/components/FilterBar.jsx:7`
- **描述**: `App.jsx` 将 `categories` 作为 prop 传递给 `FilterBar`，但 `FilterBar` 组件内虽然解构了 `categories` 参数，却**从未使用**。这是死代码（dead code），会增加不必要的重渲染和代码阅读负担。
- **影响**: 轻微性能浪费，降低代码可读性。
- **修复建议**: 从 `App.jsx` 中移除 `categories` prop 传递，并在 `FilterBar` 中移除该参数。

### 3. 编辑任务时清空文本的行为不直观

- **文件**: `src/components/TodoItem.jsx:23-29`
- **描述**: 编辑任务时如果清空所有文本后按 Enter 保存，组件会静默恢复到原始文本而没有任何提示。用户可能困惑为什么空白内容被丢弃了。
- **影响**: 用户体验困惑，缺乏反馈。
- **修复建议**: 应提示用户"内容不能为空"，或直接删除该任务，而不是静默恢复。

### 4. `<html lang="en">` 与实际内容不匹配

- **文件**: `index.html:2`
- **描述**: `index.html` 的 `lang` 属性为 `en`，但整个应用界面均为中文。这会影响屏幕阅读器的发音、浏览器翻译提示等功能。
- **影响**: 无障碍性问题，影响 SEO。
- **修复建议**: 改为 `lang="zh-CN"`。

---

## ⚠️ 代码质量 / 健壮性

### 5. localStorage 写入操作缺少错误处理

- **文件**: `src/hooks/useTodos.js:39-41`
- **描述**: `useEffect` 中的 `localStorage.setItem()` 没有 try-catch 包裹。当浏览器存储配额满、隐私模式受限或发生异常时，写入会静默抛出异常（在 StrictMode 下可能导致崩溃）。
- **影响**: 极端情况下可能导致应用崩溃。
- **修复建议**: 添加 try-catch，捕获异常时可提示用户存储空间不足。

### 6. 缺少 Error Boundary 错误边界

- **文件**: 无（整个应用缺少错误边界）
- **描述**: 应用没有任何 React Error Boundary。如果任意组件渲染时抛出异常，整个应用会白屏，用户体验极差。
- **影响**: 严重，任何异常都会导致整个应用崩溃。
- **修复建议**: 在 `App.jsx` 或 `main.jsx` 层面添加 Error Boundary 组件。

### 7. Todo 数据无大小限制

- **文件**: `src/hooks/useTodos.js`
- **描述**: 没有对 todo 列表的大小做任何限制或提醒。大量任务（数千条）会导致 localStorage 超配额、渲染卡顿等问题。
- **影响**: 长期使用后的性能与存储问题。
- **修复建议**: 可考虑在接近存储上限时给出提醒，或实现分页/虚拟滚动。

---

## 💄 UX / 用户体验

### 8. 编辑模式下无法修改优先级和分类

- **文件**: `src/hooks/useTodos.js:68-71`
- **描述**: `editTodo` 函数只支持修改文本，不支持修改任务的优先级或分类。用户必须先删除再重新添加才能变更这些属性。
- **影响**: 功能不完整。
- **修复建议**: 扩展 `editTodo` 以支持修改分类和优先级。

### 9. 缺少撤销（Undo）功能

- **描述**: 删除任务（包括左滑删除）后无法撤销。一次误操作就可能导致数据永久丢失。
- **影响**: 误操作风险。
- **修复建议**: 删除时可实现"撤销"的 toast 提示，3-5 秒内可恢复。

### 10. 缺少搜索功能

- **描述**: 目前只能按状态（全部/进行中/已完成）和分类筛选，不支持按关键词搜索任务。
- **影响**: 任务较多时查找特定任务不便。
- **修复建议**: 添加关键词搜索输入框。

### 11. 任务列表不支持排序

- **描述**: 任务始终按创建时间倒序排列，不支持按优先级、分类或字母顺序排序。
- **影响**: 无法快速聚焦高优先级任务。
- **修复建议**: 添加排序选项。

### 12. 左滑删除缺少防误触保护

- **文件**: `src/components/TodoItem.jsx:40-45`
- **描述**: 左滑 100px 即可触发删除，缺少确认步骤。在触摸设备上可能轻易误触。
- **影响**: 数据丢失风险。
- **修复建议**: 可增加删除确认对话框，或使用半滑显示删除按钮（需要再次点击）。

---

## ♿ 无障碍 (Accessibility)

### 13. 缺少 ARIA 属性

- **描述**: 所有按钮（复选框、编辑、删除、筛选、分类切换等）均缺少 `aria-label`，复选框未正确使用 `role="checkbox"` 和 `aria-checked`。
- **影响**: 屏幕阅读器用户无法正常使用。
- **修复建议**: 为所有交互元素添加合适的 ARIA 属性。

### 14. 键盘导航不完善

- **描述**: 编辑/删除按钮只在悬停时显示（`opacity-0 group-hover:opacity-100`），键盘聚焦时不可见，无法通过 Tab 键定位到这些按钮。
- **影响**: 纯键盘用户无法使用编辑/删除功能。
- **修复建议**: 键盘聚焦时也应显示操作按钮。

---

## 🧪 测试

### 15. 缺少单元测试

- **文件**: 整个 `src/` 目录无任何测试文件
- **描述**: 项目只有 E2E 测试（`test-e2e.mjs`），没有任何组件单元测试或 hook 单元测试。核心逻辑 `useTodos` hook 是纯逻辑非常适合单元测试。
- **影响**: 重构风险高，无法通过自动化手段验证核心逻辑正确性。
- **修复建议**: 为 `useTodos` hook 添加 Vitest 单元测试，为核心组件添加 React Testing Library 测试。

### 16. E2E 测试大量使用固定等待

- **文件**: `test-e2e.mjs`
- **描述**: 测试中大量使用 `waitForTimeout(300)` 等固定延迟等待，而非等待特定元素状态。这会导致测试不稳定（flaky）。
- **影响**: 测试可能在慢速环境中失败。
- **修复建议**: 改用 `waitForSelector`、`waitForFunction` 等条件等待。

---

## 🏗️ 构建/配置

### 17. `eslint.config.js` 未显式确认 `react-refresh/only-export-components`

- **文件**: `eslint.config.js`
- **描述**: 虽然引入了 `reactRefresh.configs.vite`，但配置文件中未显式确认组件导出规则。在 React 19 + Vite 环境下，该规则有助于确保 HMR 正常工作。
- **影响**: HMR 可能在某些边缘情况下失效。
- **修复建议**: 确认 `react-refresh/only-export-components` 规则已正确启用。

---

## 📊 问题汇总

| 分类 | 数量 | 严重程度 |
|------|------|---------|
| 🐛 Bug/功能缺陷 | 4 | 中 |
| ⚠️ 代码质量 | 3 | 中-低 |
| 💄 UX 体验 | 5 | 低-中 |
| ♿ 无障碍 | 2 | 中 |
| 🧪 测试 | 2 | 中 |
| 🏗️ 配置 | 1 | 低 |
