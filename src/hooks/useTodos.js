import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'cool-todos'

const CATEGORIES = [
  { id: 'all', label: '全部', color: '#8b5cf6' },
  { id: 'work', label: '工作', color: '#6366f1' },
  { id: 'personal', label: '个人', color: '#ec4899' },
  { id: 'health', label: '健康', color: '#10b981' },
  { id: 'learning', label: '学习', color: '#f59e0b' },
]

const PRIORITIES = [
  { id: 'low', label: '低', emoji: '🟢' },
  { id: 'medium', label: '中', emoji: '🟡' },
  { id: 'high', label: '高', emoji: '🔴' },
]

export function useTodos() {
  const [todos, setTodos] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  }, [todos])

  const addTodo = useCallback((text, category, priority) => {
    setTodos(prev => [{
      id: Date.now().toString(36) + Math.random().toString(36).slice(2),
      text,
      category,
      priority,
      completed: false,
      createdAt: new Date().toISOString(),
    }, ...prev])
  }, [])

  const toggleTodo = useCallback((id) => {
    setTodos(prev => prev.map(todo =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ))
  }, [])

  const deleteTodo = useCallback((id) => {
    setTodos(prev => prev.filter(todo => todo.id !== id))
  }, [])

  const editTodo = useCallback((id, text) => {
    setTodos(prev => prev.map(todo =>
      todo.id === id ? { ...todo, text } : todo
    ))
  }, [])

  const clearCompleted = useCallback(() => {
    setTodos(prev => prev.filter(todo => !todo.completed))
  }, [])

  const stats = {
    total: todos.length,
    completed: todos.filter(t => t.completed).length,
    pending: todos.filter(t => !t.completed).length,
    progress: todos.length ? Math.round((todos.filter(t => t.completed).length / todos.length) * 100) : 0,
  }

  return { todos, addTodo, toggleTodo, deleteTodo, editTodo, clearCompleted, stats, categories: CATEGORIES, priorities: PRIORITIES }
}
