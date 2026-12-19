import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { LiquidGlassCard } from './liquid-glass/LiquidGlassCard';
import { LiquidGlassButton } from './liquid-glass/LiquidGlassButton';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Đã xảy ra lỗi không mong muốn khi hiển thị giao diện.',
    };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error captured and displayed cleanly in fallback UI
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <LiquidGlassCard className="mx-auto max-w-xl p-6 text-center space-y-3">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          Không thể hiển thị mục này
        </h2>
        <p className="text-sm text-slate-600 dark:text-zinc-400 break-words">
          {this.state.message}
        </p>
        <div className="pt-1">
          <LiquidGlassButton
            type="button"
            variant="primary"
            onClick={() => this.setState({ hasError: false, message: '' })}
          >
            <RotateCcw className="h-4 w-4" />
            <span>Thử lại</span>
          </LiquidGlassButton>
        </div>
      </LiquidGlassCard>
    );
  }
}
