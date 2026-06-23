import { useState } from 'react'
import { motion, useDragControls, AnimatePresence } from 'framer-motion'
import { TrashIcon, PencilIcon } from '@heroicons/react/24/outline'
import { CheckIcon as CheckSolidIcon } from '@heroicons/react/24/solid'

/**
 * 单个 Todo 项组件
 * - 支持左滑删除
 * - 支持双击进入编辑模式
 * - 显示分类标签、优先级图标和创建日期
 */
export function TodoItem({ todo, onToggle, onDelete, onEdit, categories }) {
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState(todo.text)
  const dragControls = useDragControls()

  // 根据 todo 的分类 ID 找到对应的分类信息
  const category = categories.find(c => c.id === todo.category)
  // 优先级 -> 表情符号映射
  const priorityEmojis = { low: '🟢', medium: '🟡', high: '🔴' }

  /** 保存编辑内容 */
  const handleSave = () => {
    if (editText.trim()) {
      onEdit(todo.id, editText.trim())
    } else {
      // 如果输入为空，恢复到原始文本
      setEditText(todo.text)
    }
    setIsEditing(false)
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
        if (info.offset.x < -100) onDelete(todo.id)
      }}
      className="group"
    >
      <motion.div
        className="relative rounded-2xl overflow-hidden glass-card glass-card-hover"
        whileHover={{ y: -2 }}
      >
        {/* Delete indicator - shows when dragging left */}
        <div className="absolute inset-0 flex items-center justify-start pl-5 pointer-events-none opacity-0">
          <motion.div
            className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center border border-red-500/30"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
          >
            <TrashIcon className="w-5 h-5 text-red-400" />
          </motion.div>
        </div>

        <div className="relative flex items-center px-5 py-4">
          {/* Checkbox */}
          <motion.button
            onClick={() => onToggle(todo.id)}
            whileHover={{ scale: 1.25 }}
            whileTap={{ scale: 0.85 }}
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
          >
            {priorityEmojis[todo.priority]}
          </motion.span>

          {/* Content */}
          {isEditing ? (
            <input
              type="text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              onBlur={handleSave}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              autoFocus
              className="flex-1 bg-white/10 rounded-xl px-4 py-2 text-white outline-none border border-violet-500/50 focus:border-violet-500 smooth-all"
            />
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

          {/* Actions */}
          {!isEditing && (
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 smooth-all ml-3">
              <motion.button
                onClick={() => { setEditText(todo.text); setIsEditing(true) }}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                className="w-8 h-8 rounded-xl flex items-center justify-center text-white/30 hover:text-violet-400 hover:bg-violet-500/10 smooth-all"
              >
                <PencilIcon className="w-4 h-4" />
              </motion.button>
              <motion.button
                onClick={() => onDelete(todo.id)}
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                className="w-8 h-8 rounded-xl flex items-center justify-center text-white/30 hover:text-red-400 hover:bg-red-500/10 smooth-all"
              >
                <TrashIcon className="w-4 h-4" />
              </motion.button>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
