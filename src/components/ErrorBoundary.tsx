import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center px-6 bg-[#FFFDFD] dark:bg-[#12101A] text-[#2C2528] dark:text-[#F5EFF2]">
          <div className="max-w-md w-full rounded-2xl border border-[#E6DADC] dark:border-[rgba(244,154,194,0.25)] bg-[#FFFDFD]/90 dark:bg-[rgba(30,25,42,0.85)] p-7 text-center shadow-lg">
            <h1 className="font-serif text-2xl font-medium">
              Something went wrong
            </h1>
            <p className="mt-2 text-xs text-[#6E6266] dark:text-[#C5BAD3] leading-relaxed">
              We ran into a sync issue. Reload the page to reconnect your
              workspace.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 px-5 py-2.5 text-xs font-semibold rounded-full bg-[#2C2528] text-[#FFFDFD] dark:bg-[#F49AC2] dark:text-[#12101A] cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
