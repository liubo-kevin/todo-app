import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { TrashIcon, MagnifyingGlassIcon, ArrowPathIcon } from '@heroicons/react/24/outline'
import { useTodos } from './hooks/useTodos'
import { TodoInput } from './components/TodoInput'
import { TodoItem } from './components/TodoItem'
import { ProgressBar } from './components/ProgressBar'
import { FilterBar } from './components/FilterBar'

/**
 * 应用根组件
 * - 整合所有子组件构成完整的 Todo 应用
 * - 管理筛选状态（状态筛选 + 分类筛选 + 搜索 + 排序）
 */
export default function App() {
  const { todos, addTodo, toggleTodo, deleteTodo, editTodo, clearCompleted, undoDelete, lastDeleted, stats, categories, priorities, sortOptions, sortTodos } = useTodos()

  // 筛选状态：全部 / 进行中 / 已完成
  const [filter, setFilter] = useState('all')
  // 分类筛选状态
  const [categoryFilter, setCategoryFilter] = useState('all')
  // 搜索关键词
  const [searchQuery, setSearchQuery] = useState('')
  // 排序方式
  const [sortBy, setSortBy] = useState('newest')
  // 是否显示排序选择器
  const [showSortMenu, setShowSortMenu] = useState(false)

  // 根据筛选条件过滤 todo 列表，用 useMemo 避免不必要的重复计算
  const filteredTodos = useMemo(() => {
    let result = todos.filter(todo => {
      if (filter === 'active' && todo.completed) return false
      if (filter === 'completed' && !todo.completed) return false
      if (categoryFilter !== 'all' && todo.category !== categoryFilter) return false
      if (searchQuery.trim() && !todo.text.toLowerCase().includes(searchQuery.trim().toLowerCase())) return false
      return true
    })
    return sortTodos(result, sortBy)
  }, [todos, filter, categoryFilter, searchQuery, sortBy, sortTodos])

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#0a0a0f] text-white">
      {/* Animated background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-950/40 via-transparent to-indigo-950/30" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl animate-float-1" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-indigo-600/15 rounded-full blur-3xl animate-float-2" />
        <div className="absolute top-1/2 right-1/3 w-72 h-72 bg-pink-600/10 rounded-full blur-3xl animate-float-3" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(139,92,246,0.08),transparent_70%)]" />
      </div>

      {/* Main content */}
      <div className="relative z-10 max-w-2xl mx-auto px-6 py-8 sm:py-16">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <motion.h1
            className="text-5xl sm:text-6xl font-bold bg-gradient-to-r from-violet-400 via-purple-400 to-pink-400 bg-clip-text text-transparent"
            animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
            transition={{ duration: 8, repeat: Infinity }}
            style={{ backgroundSize: '200% auto' }}
          >
            Cool Todo ✨
          </motion.h1>
          <p className="text-white/50 mt-3 text-base tracking-wide">高效管理你的每一天</p>
        </motion.div>

        {/* Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8 p-5 rounded-2xl glass-card"
        >
          <ProgressBar stats={stats} />
        </motion.div>

        {/* Input */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <TodoInput
            onAdd={addTodo}
            categories={categories}
            priorities={priorities}
          />
        </motion.div>

        {/* Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="mb-4"
        >
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索任务..."
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white text-sm outline-none focus:border-violet-500/50 smooth-all"
              aria-label="搜索任务"
            />
          </div>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mb-6 flex items-center justify-between px-2"
        >
          <FilterBar filter={filter} onFilterChange={setFilter} />

          <div className="flex items-center gap-2">
            {/* Sort button */}
            <div className="relative">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowSortMenu(!showSortMenu)}
                className="px-3 py-2 rounded-xl text-sm font-medium text-white/40 hover:text-white/70 hover:bg-white/5 smooth-all"
                aria-label="排序方式"
              >
                {sortOptions.find(o => o.id === sortBy)?.label || '排序'} ▾
              </motion.button>
              {showSortMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute right-0 top-full mt-2 bg-[#1a1a2e] border border-white/10 rounded-xl shadow-xl overflow-hidden z-20"
                >
                  {sortOptions.map(opt => (
                    <button
                      key={opt.id}
                      onClick={() => { setSortBy(opt.id); setShowSortMenu(false) }}
                      className={`block w-full text-left px-4 py-2.5 text-sm whitespace-nowrap smooth-all ${
                        sortBy === opt.id
                          ? 'text-white bg-violet-500/20'
                          : 'text-white/50 hover:text-white hover:bg-white/5'
                      }`}
                      aria-label={`按${opt.label}排序`}
                    >
                      {opt.label}
                      {sortBy === opt.id && ' ✓'}
                    </button>
                  ))}
                </motion.div>
              )}
            </div>

            {/* Category filter chips */}
            {categories.filter(c => c.id !== 'all').map(cat => (
              <motion.button
                key={cat.id}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setCategoryFilter(cat.id === categoryFilter ? 'all' : cat.id)}
                className={`w-7 h-7 rounded-full transition-all smooth-all ${
                  categoryFilter === cat.id
                    ? 'ring-2 ring-white/60 ring-offset-2 ring-offset-transparent scale-110 glow-violet'
                    : 'opacity-50 hover:opacity-80 hover:ring-1 hover:ring-white/30'
                }`}
                style={{ background: cat.color }}
                title={cat.label}
                aria-label={`筛选${cat.label}分类`}
                role="checkbox"
                aria-checked={categoryFilter === cat.id}
              />
            ))}
            {categoryFilter !== 'all' && (
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setCategoryFilter('all')}
                className="text-white/40 hover:text-white/70 ml-2 text-sm font-medium"
                aria-label="清除分类筛选"
              >
                ✕
              </motion.button>
            )}
          </div>
        </motion.div>

        {/* Todo List */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="space-y-3"
        >
          <AnimatePresence mode="popLayout">
            {filteredTodos.map(todo => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={toggleTodo}
                onDelete={deleteTodo}
                onEdit={editTodo}
                categories={categories}
                priorities={priorities}
              />
            ))}
          </AnimatePresence>

          {/* Empty state */}
          {filteredTodos.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-20 glass-card rounded-2xl"
            >
              <motion.div
                className="text-6xl mb-6"
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {searchQuery ? '🔍' : filter === 'completed' ? '🎯' : filter === 'active' ? '🎉' : '📝'}
              </motion.div>
              <p className="text-white/40 text-lg font-medium">
                {searchQuery
                  ? '没有找到匹配的任务'
                  : filter === 'completed'
                    ? '还没有已完成的任务'
                    : filter === 'active'
                      ? '所有任务都已完成！'
                      : '开始添加你的第一个任务吧'}
              </p>
              <p className="text-white/20 text-sm mt-2">
                {searchQuery
                  ? '试试其他关键词'
                  : filter === 'completed'
                    ? '完成一些任务后会在这里显示'
                    : filter === 'active'
                      ? '继续保持！'
                      : '点击上方输入框开始'}
              </p>
            </motion.div>
          )}
        </motion.div>

        {/* Footer actions */}
        {stats.completed > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-8 flex justify-center"
          >
            <motion.button
              onClick={clearCompleted}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-white/40 hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/30 border border-transparent text-sm font-medium smooth-all"
              aria-label={`清除已完成的任务（${stats.completed} 项）`}
            >
              <TrashIcon className="w-4 h-4" />
              清除已完成的任务 ({stats.completed})
            </motion.button>
          </motion.div>
        )}

        {/* Keyboard hint */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-center text-white/20 text-xs mt-10 tracking-wider"
        >
          左滑删除 · 点击复选框完成 · 双击编辑
        </motion.p>
      </div>

      {/* Undo Toast */}
      <AnimatePresence>
        {lastDeleted && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50"
          >
            <motion.div
              className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-[#1a1a2e] border border-white/10 shadow-2xl"
            >
              <span className="text-white/70 text-sm">任务已删除</span>
              <motion.button
                onClick={undoDelete}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-500/20 text-violet-400 text-sm font-medium hover:bg-violet-500/30 smooth-all"
                aria-label="撤销删除"
              >
                <ArrowPathIcon className="w-4 h-4" />
                撤销
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
