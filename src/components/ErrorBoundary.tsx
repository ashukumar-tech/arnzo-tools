import { Component, type ErrorInfo, type ReactNode } from 'react';
import { signalRouteReady } from '@/src/utils/routeReady';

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
    signalRouteReady();
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
    this.props.onReset?.();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-xl bg-[#141414] border border-rose-500/30 p-6 space-y-3">
          <h3 className="text-sm font-semibold text-[#F5F5F5]">Unable to load this utility</h3>
          <p className="text-xs text-[#A3A3A3]">{this.state.errorMessage}</p>
          <button
            type="button"
            onClick={this.handleReset}
            className="rounded-lg bg-[#1B1B20] border border-[#292929] px-3.5 py-2 text-xs font-medium text-[#E6E9EF] hover:border-white/25 transition-colors"
          >
            Return to Hub
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
