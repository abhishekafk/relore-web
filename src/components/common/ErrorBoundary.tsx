import React, { Component, type ReactNode } from 'react';
import { Wordmark } from '../ui/Wordmark';
import { Button } from '../ui/Button';
import { RotateCcw, Home } from 'lucide-react';
import { copy } from '../../copy/en';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  override componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('[Relore ErrorBoundary] Caught render error:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/app';
  };

  handleReload = () => {
    window.location.reload();
  };

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-canvas text-ink flex flex-col items-center justify-center p-6 text-center select-none selection:bg-accent selection:text-white">
          <Wordmark size="md" className="mb-8" />

          <div className="bg-white border-2 border-ink rounded-[28px] p-8 sm:p-10 max-w-lg w-full sticker-shadow space-y-6">
            <div className="w-16 h-16 rounded-2xl bg-[#EFE8D8] border-2 border-ink flex items-center justify-center mx-auto sticker-shadow">
              <span className="text-3xl text-accent font-serif">✦</span>
            </div>

            <div className="space-y-2">
              <h2 className="font-fraunces text-2xl sm:text-3xl font-bold text-ink tracking-tight">
                {copy.errorBoundary.title}
              </h2>
              <p className="text-sm text-ink-muted leading-relaxed">
                {copy.errorBoundary.subtitle}
              </p>
            </div>

            {this.state.error?.message && (
              <div className="p-3 rounded-xl bg-canvas border border-ink text-left text-xs font-mono text-ink-muted overflow-x-auto max-h-24">
                {this.state.error.message}
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Button
                variant="primary"
                onClick={this.handleReload}
                leftIcon={<RotateCcw className="w-4 h-4" />}
                className="w-full sm:w-auto"
              >
                {copy.errorBoundary.refresh}
              </Button>
              <Button
                variant="secondary"
                onClick={this.handleReset}
                leftIcon={<Home className="w-4 h-4" />}
                className="w-full sm:w-auto"
              >
                {copy.errorBoundary.home}
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
