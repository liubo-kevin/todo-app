import { motion } from 'framer-motion'

/**
 * 筛选栏组件
 * - 提供「全部 / 进行中 / 已完成」三种筛选模式
 */
export function FilterBar({ filter, onFilterChange }) {
  const filters = [
    { id: 'all', label: '全部', icon: '📋' },
    { id: 'active', label: '进行中', icon: '⚡' },
    { id: 'completed', label: '已完成', icon: '✅' },
  ]

  return (
    <div className="flex items-center gap-2">
      {filters.map(f => (
        <motion.button
          key={f.id}
          onClick={() => onFilterChange(f.id)}
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          className={`px-4 py-2 rounded-xl text-sm font-medium smooth-all ${
            filter === f.id
              ? 'bg-white/10 text-white ring-1 ring-white/20'
              : 'text-white/40 hover:text-white/70 hover:bg-white/5'
          }`}
          aria-label={`筛选: ${f.label}`}
          aria-pressed={filter === f.id}
        >
          <span className="mr-1.5">{f.icon}</span>
          {f.label}
        </motion.button>
      ))}
    </div>
  )
}
