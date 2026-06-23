import { motion } from 'framer-motion'

/**
 * 进度条组件
 * - 显示整体完成进度百分比
 * - 附带已完成数量和总计数量
 * - 带有流光闪烁动画效果
 */
export function ProgressBar({ stats }) {
  const { progress, completed, total } = stats

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-white/40 text-sm font-medium">进度</span>
        <motion.span
          key={progress}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-white font-bold text-lg"
        >
          {progress}%
        </motion.span>
      </div>
      <div className="h-3 rounded-full bg-white/5 overflow-hidden relative" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label={`已完成 ${completed} 项，共 ${total} 项`}>
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-pink-500 relative overflow-hidden"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        >
          {/* Shimmer effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
        </motion.div>
      </div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-white/30">
          <span className="text-violet-400 font-medium">{completed}</span> 已完成
        </span>
        <span className="text-white/30">
          共 <span className="text-white/50 font-medium">{total}</span> 项
        </span>
      </div>
    </div>
  )
}
