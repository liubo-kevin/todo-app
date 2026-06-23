import { useState } from 'react'
import { motion, useDragControls, AnimatePresence } from 'framer-motion'
import { TrashIcon, PencilIcon } from '@heroicons/react/24/outline'
import { CheckIcon as CheckSolidIcon } from '@heroicons/react/24/solid'

/**
 * 单个 Todo 项组件
 * - 支持左滑显示删除确认
 * - 支持双击进入编辑模式
 * - 显示分类标签、优先级图标和创建日期
 */
export function TodoItem({ todo, onToggle, onDelete, onEdit, categories, priorities }) {
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState(todo.text)
  const [editCategory, setEditCategory] = useState(todo.category)
  const [editPriority, setEditPriority] = useState(todo.priority)
  const [editError, setEditError] = useState('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const dragControls = useDragControls()

  // 根据 todo 的分类 ID 找到对应的分类信息
  const category = categories.find(c => c.id === todo.category)
  // 优先级 -> 表情符号映射
  const priorityEmojis = { low: '🟢', medium: '🟡', high: '🔴' }

  /** 保存编辑内容 */
  const handleSave = () => {
    if (!editText.trim()) {
      setEditError('任务内容不能为空')
      return
    }
    onEdit(todo.id, editText.trim(), editCategory, editPriority)
    setIsEditing(false)
    setEditError('')
  }

  /** 取消编辑 */
  const handleCancel = () => {
    setEditText(todo.text)
    setEditCategory(todo.category)
    setEditPriority(todo.priority)
    setEditError('')
    setIsEditing(false)
  }

  /** 确认删除 */
  const confirmDelete = () => {
    onDelete(todo.id)
    setShowDeleteConfirm(false)
  }

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -100, scale: 0.9 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      drag="x"
      dragControls={dragControls}
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={(e, info) => {
        if (info.offset.x < -100) setShowDeleteConfirm(true)
      }}
      className="group"
    >
      <motion.div
        className="relative rounded-2xl overflow-hidden glass-card glass-card-hover"
        whileHover={{ y: -2 }}
      >
        <div className="relative flex items-center px-5 py-4">
          {/* Checkbox */}
          <motion.button
            onClick={() => onToggle(todo.id)}
            whileHover={{ scale: 1.25 }}
            whileTap={{ scale: 0.85 }}
            role="checkbox"
            aria-checked={todo.completed}
            aria-label={todo.completed ? '标记为未完成' : '标记为已完成'}
            className={`w-7 h-7 rounded-xl border-2 flex items-center justify-center mr-4 flex-shrink-0 smooth-all ${
              todo.completed
                ? 'bg-gradient-to-br from-violet-500 to-indigo-500 border-transparent glow-violet'
                : 'border-white/20 hover:border-violet-400 hover:bg-violet-500/10'
            }`}
          >
            <AnimatePresence>
              {todo.completed && (
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 500 }}
                >
                  <CheckSolidIcon className="w-4 h-4 text-white" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>

          {/* Priority */}
          <motion.span
            className="text-lg mr-3 flex-shrink-0"
            whileHover={{ scale: 1.3 }}
            aria-label={`优先级: ${{ low: '低', medium: '中', high: '高' }[todo.priority] || todo.priority}`}
          >
            {priorityEmojis[todo.priority]}
          </motion.span>

          {/* Content */}
          {isEditing ? (
            <div className="flex-1">
              <input
                type="text"
                value={editText}
                onChange={(e) => { setEditText(e.target.value); setEditError('') }}
                onBlur={handleSave}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSave()
                  if (e.key === 'Escape') handleCancel()
                }}
                autoFocus
                className="w-full bg-white/10 rounded-xl px-4 py-2 text-white outline-none border border-violet-500/50 focus:border-violet-500 smooth-all"
                aria-label="编辑任务内容"
              />
              {editError && (
                <p className="text-red-400 text-xs mt-1 ml-1" role="alert">{editError}</p>
              )}
              <div className="flex items-center gap-3 mt-2">
                {/* Edit category */}
                <div className="flex items-center gap-1">
                  <span className="text-white/30 text-xs">分类:</span>
                  <div className="flex gap-1">
                    {categories.filter(c => c.id !== 'all').map(cat => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setEditCategory(cat.id)}
                        className={`px-2 py-0.5 rounded-lg text-xs font-medium smooth-all ${
                          editCategory === cat.id
                            ? 'text-white shadow-lg'
                            : 'text-white/40 hover:text-white/70 border border-white/10'
                        }`}
                        style={{
                          background: editCategory === cat.id ? cat.color : 'transparent',
                        }}
                        aria-label={`分类: ${cat.label}`}
                        aria-pressed={editCategory === cat.id}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="w-px h-4 bg-white/10" />
                {/* Edit priority */}
                <div className="flex items-center gap-1">
                  <span className="text-white/30 text-xs">优先级:</span>
                  {priorities.map(p => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setEditPriority(p.id)}
                      className={`text-sm smooth-all ${
                        editPriority === p.id ? 'scale-125' : 'opacity-40 hover:opacity-70'
                      }`}
                      aria-label={`优先级: ${p.label}`}
                      aria-pressed={editPriority === p.id}
                    >
                      {p.emoji}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 min-w-0">
              <span
                className={`block truncate text-base smooth-all ${
                  todo.completed ? 'text-white/30 line-through' : 'text-white/90'
                }`}
              >
                {todo.text}
              </span>
              <div className="flex items-center gap-2 mt-2">
                {category && category.id !== 'all' && (
                  <span
                    className="text-xs px-2 py-1 rounded-lg font-medium"
                    style={{ background: category.color + '40', color: category.color }}
                  >
                    {category.label}
                  </span>
                )}
                <span className="text-xs text-white/25">
                  {new Date(todo.createdAt).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })}
                </span>
              </div>
            </div>
          )}

          {/* Actions - visible on hover AND keyboard focus */}
          {!isEditing && !showDeleteConfirm && (
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 smooth-all ml-3">
              <motion.button
                onClick={() => { setEditText(todo.text); setEditCategory(todo.category); setEditPriority(todo.priority); setIsEditing(true) }}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                className="w-8 h-8 rounded-xl flex items-center justify-center text-white/30 hover:text-violet-400 hover:bg-violet-500/10 smooth-all"
                aria-label="编辑任务"
              >
                <PencilIcon className="w-4 h-4" />
              </motion.button>
              <motion.button
                onClick={() => setShowDeleteConfirm(true)}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                className="w-8 h-8 rounded-xl flex items-center justify-center text-white/30 hover:text-red-400 hover:bg-red-500/10 smooth-all"
                aria-label="删除任务"
              >
                <TrashIcon className="w-4 h-4" />
              </motion.button>
            </div>
          )}
        </div>

        {/* Delete confirmation overlay */}
        <AnimatePresence>
          {showDeleteConfirm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-end pr-4 bg-red-500/10 backdrop-blur-sm"
            >
              <div className="flex items-center gap-2">
                <motion.button
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  onClick={confirmDelete}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 rounded-xl bg-red-500 text-white text-sm font-medium"
                  aria-label="确认删除"
                >
                  确认删除
                </motion.button>
                <motion.button
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  onClick={() => setShowDeleteConfirm(false)}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-4 py-2 rounded-xl bg-white/10 text-white/70 text-sm font-medium"
                  aria-label="取消删除"
                >
                  取消
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  )
}
