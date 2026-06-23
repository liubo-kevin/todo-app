import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useTodos } from '../hooks/useTodos'

describe('useTodos', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('初始状态应为空列表', () => {
    const { result } = renderHook(() => useTodos())
    expect(result.current.todos).toEqual([])
    expect(result.current.stats).toEqual({ total: 0, completed: 0, pending: 0, progress: 0 })
  })

  it('应该能添加任务', () => {
    const { result } = renderHook(() => useTodos())
    act(() => {
      result.current.addTodo('测试任务', 'work', 'high')
    })
    expect(result.current.todos).toHaveLength(1)
    expect(result.current.todos[0].text).toBe('测试任务')
    expect(result.current.todos[0].category).toBe('work')
    expect(result.current.todos[0].priority).toBe('high')
    expect(result.current.todos[0].completed).toBe(false)
    expect(result.current.todos[0].id).toBeDefined()
    expect(result.current.todos[0].createdAt).toBeDefined()
  })

  it('新任务应插入到列表最前面', () => {
    const { result } = renderHook(() => useTodos())
    act(() => { result.current.addTodo('任务一', 'work', 'low') })
    act(() => { result.current.addTodo('任务二', 'personal', 'high') })
    expect(result.current.todos).toHaveLength(2)
    expect(result.current.todos[0].text).toBe('任务二')
    expect(result.current.todos[1].text).toBe('任务一')
  })

  it('应该能切换任务完成状态', () => {
    const { result } = renderHook(() => useTodos())
    act(() => { result.current.addTodo('测试任务', 'work', 'medium') })
    const id = result.current.todos[0].id

    act(() => { result.current.toggleTodo(id) })
    expect(result.current.todos[0].completed).toBe(true)

    act(() => { result.current.toggleTodo(id) })
    expect(result.current.todos[0].completed).toBe(false)
  })

  it('应该能删除任务', () => {
    const { result } = renderHook(() => useTodos())
    act(() => { result.current.addTodo('任务一', 'work', 'low') })
    act(() => { result.current.addTodo('任务二', 'personal', 'high') })
    const id = result.current.todos[0].id

    act(() => { result.current.deleteTodo(id) })
    expect(result.current.todos).toHaveLength(1)
    expect(result.current.todos[0].text).toBe('任务一')
  })

  it('删除后应记录 lastDeleted 以便撤销', () => {
    const { result } = renderHook(() => useTodos())
    act(() => { result.current.addTodo('测试任务', 'work', 'medium') })
    const id = result.current.todos[0].id

    act(() => { result.current.deleteTodo(id) })
    expect(result.current.lastDeleted).not.toBeNull()
    expect(result.current.lastDeleted.text).toBe('测试任务')
  })

  it('应能撤销删除', () => {
    const { result } = renderHook(() => useTodos())
    act(() => { result.current.addTodo('测试任务', 'work', 'medium') })
    const id = result.current.todos[0].id

    act(() => { result.current.deleteTodo(id) })
    expect(result.current.todos).toHaveLength(0)

    act(() => { result.current.undoDelete() })
    expect(result.current.todos).toHaveLength(1)
    expect(result.current.todos[0].text).toBe('测试任务')
    expect(result.current.lastDeleted).toBeNull()
  })

  it('应该能编辑任务（文本、分类、优先级）', () => {
    const { result } = renderHook(() => useTodos())
    act(() => { result.current.addTodo('原始任务', 'work', 'low') })
    const id = result.current.todos[0].id

    act(() => { result.current.editTodo(id, '已编辑任务', 'personal', 'high') })
    expect(result.current.todos[0].text).toBe('已编辑任务')
    expect(result.current.todos[0].category).toBe('personal')
    expect(result.current.todos[0].priority).toBe('high')
  })

  it('编辑时只传文本应保持分类和优先级不变', () => {
    const { result } = renderHook(() => useTodos())
    act(() => { result.current.addTodo('原始任务', 'work', 'low') })
    const id = result.current.todos[0].id

    act(() => { result.current.editTodo(id, '仅改文本') })
    expect(result.current.todos[0].text).toBe('仅改文本')
    expect(result.current.todos[0].category).toBe('work')
    expect(result.current.todos[0].priority).toBe('low')
  })

  it('应该能清除已完成任务', () => {
    const { result } = renderHook(() => useTodos())
    act(() => { result.current.addTodo('任务一', 'work', 'low') })
    act(() => { result.current.addTodo('任务二', 'personal', 'high') })
    act(() => { result.current.addTodo('任务三', 'health', 'medium') })

    const id1 = result.current.todos[2].id
    const id2 = result.current.todos[1].id
    act(() => { result.current.toggleTodo(id1) })
    act(() => { result.current.toggleTodo(id2) })

    act(() => { result.current.clearCompleted() })
    expect(result.current.todos).toHaveLength(1)
    expect(result.current.todos[0].text).toBe('任务三')
  })

  it('统计数据应实时更新', () => {
    const { result } = renderHook(() => useTodos())
    expect(result.current.stats).toEqual({ total: 0, completed: 0, pending: 0, progress: 0 })

    act(() => { result.current.addTodo('任务一', 'work', 'low') })
    act(() => { result.current.addTodo('任务二', 'personal', 'high') })
    expect(result.current.stats.total).toBe(2)
    expect(result.current.stats.pending).toBe(2)
    expect(result.current.stats.completed).toBe(0)
    expect(result.current.stats.progress).toBe(0)

    act(() => { result.current.toggleTodo(result.current.todos[0].id) })
    expect(result.current.stats.completed).toBe(1)
    expect(result.current.stats.pending).toBe(1)
    expect(result.current.stats.progress).toBe(50)
  })

  it('分类列表和优先级列表应正确返回', () => {
    const { result } = renderHook(() => useTodos())
    expect(result.current.categories).toHaveLength(5)
    expect(result.current.priorities).toHaveLength(3)
    expect(result.current.sortOptions).toHaveLength(4)
  })

  it('排序功能应正确工作', () => {
    const { result } = renderHook(() => useTodos())
    act(() => { result.current.addTodo('B任务', 'work', 'low') })
    act(() => { result.current.addTodo('A任务', 'personal', 'high') })
    act(() => { result.current.addTodo('C任务', 'health', 'medium') })

    const sortedAlpha = result.current.sortTodos([...result.current.todos], 'alphabetical')
    expect(sortedAlpha[0].text).toBe('A任务')
    expect(sortedAlpha[1].text).toBe('B任务')
    expect(sortedAlpha[2].text).toBe('C任务')

    const sortedPriority = result.current.sortTodos([...result.current.todos], 'priority')
    expect(sortedPriority[0].priority).toBe('high')
    expect(sortedPriority[1].priority).toBe('medium')
    expect(sortedPriority[2].priority).toBe('low')
  })

  it('应限制最大任务数量', () => {
    const { result } = renderHook(() => useTodos())
    // 快速填充到接近上限
    for (let i = 0; i < 500; i++) {
      act(() => { result.current.addTodo(`任务${i}`, 'work', 'low') })
    }
    expect(result.current.todos).toHaveLength(500)

    // 尝试再添加一个，应被拒绝
    act(() => { result.current.addTodo('超额任务', 'work', 'high') })
    expect(result.current.todos).toHaveLength(500)
  })
})
