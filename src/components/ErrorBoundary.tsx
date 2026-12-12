import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred while rendering this tool.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Tool workspace error:', error, info);
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
    this.props.onReset?.();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-xl bg-[#14181F] border border-rose-500/30 p-6 space-y-3">
          <h3 className="text-sm font-semibold text-[#F8FAFC]">Unable to load this utility</h3>
          <p className="text-xs text-[#94A3B8]">{this.state.errorMessage}</p>
          <button
            type="button"
            onClick={this.handleReset}
            className="rounded-lg bg-[#1A2029] border border-white/[0.1] px-3.5 py-2 text-xs font-medium text-[#E6E9EF] hover:border-white/25 transition-colors"
          >
            Return to Hub
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
