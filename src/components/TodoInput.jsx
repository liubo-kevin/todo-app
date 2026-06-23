import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PlusIcon, SparklesIcon } from '@heroicons/react/24/outline'

/**
 * 新增任务的输入组件
 * - 点击展开分类和优先级选项
 * - 支持表单提交（回车或点击 + 按钮）
 */
export function TodoInput({ onAdd, categories, priorities }) {
  const [text, setText] = useState('')        // 输入文本
  const [category, setCategory] = useState('personal')  // 默认分类：个人
  const [priority, setPriority] = useState('medium')    // 默认优先级：中
  const [isExpanded, setIsExpanded] = useState(false)   // 是否展开高级选项
  const inputRef = useRef(null)

  // 展开时自动聚焦到输入框
  useEffect(() => {
    if (isExpanded && inputRef.current) {
      inputRef.current.focus()
    }
  }, [isExpanded])

  /** 提交新任务 */
  const handleSubmit = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    onAdd(text.trim(), category, priority)
    setText('')
    setPriority('medium')  // 重置优先级为默认
  }

  return (
    <motion.div
      layout
      className="relative"
      onClick={() => setIsExpanded(true)}
    >
      <motion.div
        className="rounded-2xl overflow-hidden glass-card glass-card-hover"
        whileHover={{ y: -2 }}
      >
        <form onSubmit={handleSubmit}>
          <div className="flex items-center px-5 py-4">
            <motion.button
              type="submit"
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.85 }}
              className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-500 via-purple-500 to-indigo-500 flex items-center justify-center mr-4 flex-shrink-0 glow-violet"
              aria-label="添加任务"
            >
              <PlusIcon className="w-6 h-6 text-white" />
            </motion.button>
            <input
              ref={inputRef}
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="添加新任务..."
              className="flex-1 bg-transparent text-white placeholder-white/40 outline-none text-lg font-medium"
              aria-label="新任务内容"
            />
            <AnimatePresence>
              {text.trim() && (
                <motion.span
                  initial={{ opacity: 0, scale: 0, rotate: -180 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  exit={{ opacity: 0, scale: 0, rotate: 180 }}
                  transition={{ type: 'spring', stiffness: 500 }}
                  className="ml-3"
                >
                  <SparklesIcon className="w-6 h-6 text-violet-400" />
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="px-5 pb-4 flex items-center gap-4 border-t border-white/5 pt-3"
              >
                <div className="flex items-center gap-2">
                  <span className="text-white/30 text-sm font-medium">分类</span>
                  <div className="flex gap-1.5">
                    {categories.filter(c => c.id !== 'all').map(cat => (
                      <motion.button
                        key={cat.id}
                        type="button"
                        whileHover={{ scale: 1.1, y: -2 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setCategory(cat.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium smooth-all ${
                          category === cat.id
                            ? 'text-white shadow-lg'
                            : 'text-white/40 hover:text-white/70 border border-white/10 hover:border-white/20'
                        }`}
                        style={{
                          background: category === cat.id ? cat.color : 'transparent',
                        }}
                        aria-label={`分类: ${cat.label}`}
                        aria-pressed={category === cat.id}
                      >
                        {cat.label}
                      </motion.button>
                    ))}
                  </div>
                </div>
                <div className="w-px h-6 bg-white/10" />
                <div className="flex items-center gap-2">
                  <span className="text-white/30 text-sm font-medium">优先级</span>
                  <div className="flex gap-1.5">
                    {priorities.map(p => (
                      <motion.button
                        key={p.id}
                        type="button"
                        whileHover={{ scale: 1.2 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => setPriority(p.id)}
                        className={`w-8 h-8 rounded-xl flex items-center justify-center text-base smooth-all ${
                          priority === p.id ? 'bg-white/15 scale-110 ring-1 ring-white/30' : 'opacity-40 hover:opacity-70'
                        }`}
                        aria-label={`优先级: ${p.label}`}
                        aria-pressed={priority === p.id}
                      >
                        {p.emoji}
                      </motion.button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </motion.div>
    </motion.div>
  )
}
