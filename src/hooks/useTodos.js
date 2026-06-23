import { useState, useEffect, useCallback, useRef } from 'react'

// ===== 持久化存储 key =====
const STORAGE_KEY = 'cool-todos'
// ===== Todo 最大数量限制 =====
const MAX_TODOS = 500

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

  // 撤销删除相关状态
  const [lastDeleted, setLastDeleted] = useState(null) // 最近删除的 todo，用于撤销
  const undoTimeoutRef = useRef(null)

  // 自动同步：每次 todos 变化时写回 localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
    } catch (e) {
      console.warn('存储空间不足，无法保存数据:', e.message)
    }
  }, [todos])

  /** 添加新任务（插到列表最前面） */
  const addTodo = useCallback((text, category, priority) => {
    setTodos(prev => {
      if (prev.length >= MAX_TODOS) {
        alert(`任务数量已达到上限（${MAX_TODOS} 条），请先清理一些任务`)
        return prev
      }
      return [{
        id: Date.now().toString(36) + Math.random().toString(36).slice(2), // 生成唯一 ID
        text,
        category,
        priority,
        completed: false,
        createdAt: new Date().toISOString(),
      }, ...prev]
    })
  }, [])

  /** 切换任务的完成状态 */
  const toggleTodo = useCallback((id) => {
    setTodos(prev => prev.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ))
  }, [])

  /** 删除指定任务（可撤销） */
  const deleteTodo = useCallback((id) => {
    // 清除之前的撤销超时
    if (undoTimeoutRef.current) clearTimeout(undoTimeoutRef.current)
    // 先保存被删除的项以便撤销
    const todoToDelete = todos.find(t => t.id === id) || null
    setTodos(prev => prev.filter(todo => todo.id !== id))
    setLastDeleted(todoToDelete)
    // 5 秒后自动清除撤销机会
    undoTimeoutRef.current = setTimeout(() => setLastDeleted(null), 5000)
  }, [todos])

  /** 撤销最近一次删除 */
  const undoDelete = useCallback(() => {
    if (!lastDeleted) return
    if (undoTimeoutRef.current) clearTimeout(undoTimeoutRef.current)
    setTodos(prev => [lastDeleted, ...prev])
    setLastDeleted(null)
  }, [lastDeleted])

  /** 编辑任务内容（支持修改文本、分类和优先级） */
  const editTodo = useCallback((id, text, category, priority) => {
    setTodos(prev => prev.map(todo =>
      todo.id === id ? {
        ...todo,
        text: text !== undefined ? text : todo.text,
        category: category !== undefined ? category : todo.category,
        priority: priority !== undefined ? priority : todo.priority,
      } : todo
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

  // 排序选项
  const sortOptions = [
    { id: 'newest', label: '最新优先' },
    { id: 'oldest', label: '最早优先' },
    { id: 'priority', label: '优先级高到低' },
    { id: 'alphabetical', label: '按字母排序' },
  ]

  /** 对 todo 列表进行排序 */
  const sortTodos = useCallback((todos, sortBy) => {
    const sorted = [...todos]
    switch (sortBy) {
      case 'oldest':
        sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        break
      case 'priority': {
        const priorityOrder = { high: 0, medium: 1, low: 2 }
        sorted.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority])
        break
      }
      case 'alphabetical':
        sorted.sort((a, b) => a.text.localeCompare(b.text, 'zh-CN'))
        break
      default: // 'newest'
        sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    }
    return sorted
  }, [])

  return { todos, addTodo, toggleTodo, deleteTodo, undoDelete, lastDeleted, editTodo, clearCompleted, stats, categories: CATEGORIES, priorities: PRIORITIES, sortOptions, sortTodos }
}
