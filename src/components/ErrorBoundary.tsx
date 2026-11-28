import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallbackTitle?: string;
  fallbackActionLabel?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Catch unexpected render errors in child views and provide an accessible recovery action.
 */
export default class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error): void {
    console.error('UI ErrorBoundary caught error:', error.message);
  }

  handleReset = (): void => {
    this.setState({ hasError: false });
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div
          className="card border-red-200 bg-red-50 text-center space-y-3"
          role="alert"
          aria-live="assertive"
        >
          <p className="font-semibold text-red-900">
            {this.props.fallbackTitle ?? 'Something went wrong loading this view.'}
          </p>
          <button type="button" onClick={this.handleReset} className="btn-secondary">
            {this.props.fallbackActionLabel ?? 'Try again'}
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
