import { Component } from 'react'

/**
 * 错误边界组件
 * - 捕获子组件渲染时的未捕获异常
 * - 防止整个应用因局部错误而白屏
 */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('应用出现异常:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f] text-white">
          <div className="text-center p-8 max-w-md">
            <div className="text-6xl mb-6">💥</div>
            <h1 className="text-2xl font-bold mb-4">应用出现异常</h1>
            <p className="text-white/50 mb-6">
              抱歉，应用遇到了意外错误。请尝试刷新页面。
            </p>
            <p className="text-white/20 text-xs mb-6 font-mono break-all">
              {this.state.error?.message}
            </p>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null })
                window.location.reload()
              }}
              className="px-6 py-3 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 text-white font-medium hover:opacity-90 transition-all"
            >
              刷新页面
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
