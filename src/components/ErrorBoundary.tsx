import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    this.setState({
      error,
      errorInfo
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-screen items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-xl border border-red-500/30 bg-dark-card p-6 sm:p-8" role="alert">
            <div className="mb-6 text-center">
              <div className="mb-4 text-5xl sm:text-6xl" aria-hidden="true">💥</div>
              <h1 className="mb-2 text-2xl font-bold text-red-400 sm:text-3xl">Something went wrong</h1>
              <p className="text-sm text-gray-400 sm:text-base">The application encountered an unexpected error</p>
            </div>

            <div className="mb-6 rounded-lg border border-dark-border bg-dark-bg p-4">
              <h2 className="mb-2 text-base font-semibold text-red-400 sm:text-lg">Error Details:</h2>
              <pre className="overflow-x-auto whitespace-pre-wrap text-sm text-gray-300">
                {this.state.error?.toString()}
              </pre>
            </div>

            {this.state.errorInfo && (
              <details className="mb-6 rounded-lg border border-dark-border bg-dark-bg p-4">
                <summary className="dash-focus cursor-pointer rounded text-gray-300 hover:text-blue-400">
                  Component Stack Trace
                </summary>
                <pre className="mt-2 overflow-x-auto whitespace-pre-wrap text-xs text-gray-400">
                  {this.state.errorInfo.componentStack}
                </pre>
              </details>
            )}

            <div className="flex flex-col justify-center gap-3 sm:flex-row sm:gap-4">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="dash-focus inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white transition-colors hover:bg-blue-500 active:bg-blue-700"
              >
                <span aria-hidden="true">🔄</span> Reload Page
              </button>
              <button
                type="button"
                onClick={() => {
                  localStorage.clear();
                  window.location.reload();
                }}
                className="dash-focus inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-red-600 px-6 py-3 font-medium text-white transition-colors hover:bg-red-500 active:bg-red-700"
              >
                <span aria-hidden="true">🗑️</span> Clear Cache & Reload
              </button>
            </div>

            <div className="mt-6 text-center text-sm text-gray-400">
              <p>If this problem persists, check the browser console (F12) for more details</p>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
