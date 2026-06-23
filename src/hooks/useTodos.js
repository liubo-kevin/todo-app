import { useState, useEffect, useCallback } from 'react'

// ===== 持久化存储 key =====
const STORAGE_KEY = 'cool-todos'

// ===== 预定义分类 =====
const CATEGORIES = [
  { id: 'all', label: '全部', color: '#8b5cf6' },
  { id: 'work', label: '工作', color: '#6366f1' },
  { id: 'personal', label: '个人', color: '#ec4899' },
  { id: 'health', label: '健康', color: '#10b981' },
  { id: 'learning', label: '学习', color: '#f59e0b' },
]

// ===== 预定义优先级 =====
const PRIORITIES = [
  { id: 'low', label: '低', emoji: '🟢' },
  { id: 'medium', label: '中', emoji: '🟡' },
  { id: 'high', label: '高', emoji: '🔴' },
]

/**
 * Todo 核心逻辑的自定义 Hook
 * - 数据存储在 localStorage 中实现持久化
 * - 提供增删改查及清除已完成等功能
 */
export function useTodos() {
  // 初始化：从 localStorage 读取已保存的 todo 列表，若没有则返回空数组
  const [todos, setTodos] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  // 自动同步：每次 todos 变化时写回 localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  }, [todos])

  /** 添加新任务（插到列表最前面） */
  const addTodo = useCallback((text, category, priority) => {
    setTodos(prev => [{
      id: Date.now().toString(36) + Math.random().toString(36).slice(2), // 生成唯一 ID
      text,
      category,
      priority,
      completed: false,
      createdAt: new Date().toISOString(),
    }, ...prev])
  }, [])

  /** 切换任务的完成状态 */
  const toggleTodo = useCallback((id) => {
    setTodos(prev => prev.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ))
  }, [])

  /** 删除指定任务 */
  const deleteTodo = useCallback((id) => {
    setTodos(prev => prev.filter(todo => todo.id !== id))
  }, [])

  /** 编辑任务文本 */
  const editTodo = useCallback((id, text) => {
    setTodos(prev => prev.map(todo =>
      todo.id === id ? { ...todo, text } : todo
    ))
  }, [])

  /** 一键清除所有已完成的任务 */
  const clearCompleted = useCallback(() => {
    setTodos(prev => prev.filter(todo => !todo.completed))
  }, [])

  // 实时统计数据
  const stats = {
    total: todos.length,
    completed: todos.filter(t => t.completed).length,
    pending: todos.filter(t => !t.completed).length,
    progress: todos.length ? Math.round((todos.filter(t => t.completed).length / todos.length) * 100) : 0,
  }

  return { todos, addTodo, toggleTodo, deleteTodo, editTodo, clearCompleted, stats, categories: CATEGORIES, priorities: PRIORITIES }
}
