import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error caught by ErrorBoundary:', error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            padding: '24px',
            margin: '24px auto',
            maxWidth: '600px',
            backgroundColor: '#FFF0F0',
            border: '1px solid #FF8080',
            borderRadius: '12px',
            fontFamily: 'system-ui, -apple-system, sans-serif',
            color: '#900',
          }}
          data-testid="error-boundary-fallback"
        >
          <h2 style={{ margin: '0 0 12px 0', fontSize: '20px' }}>Something went wrong</h2>
          <p style={{ margin: '0 0 16px 0', fontSize: '14px', color: '#333' }}>
            An unexpected error occurred. Here are the details:
          </p>
          <pre
            style={{
              padding: '12px',
              backgroundColor: '#FFF',
              border: '1px solid #E5E5E5',
              borderRadius: '6px',
              overflowX: 'auto',
              fontSize: '13px',
              color: '#C00',
              whiteSpace: 'pre-wrap',
            }}
          >
            {import.meta.env.DEV ? this.state.error?.toString() : 'Something went wrong. Please reload the page.'}
          </pre>
          {import.meta.env.DEV && this.state.errorInfo?.componentStack && (
            <details style={{ marginTop: '12px', fontSize: '12px', color: '#666' }}>
              <summary style={{ cursor: 'pointer', marginBottom: '8px' }}>Component Stack</summary>
              <pre
                style={{
                  padding: '8px',
                  backgroundColor: '#F8F8F8',
                  borderRadius: '4px',
                  overflowX: 'auto',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {this.state.errorInfo.componentStack}
              </pre>
            </details>
          )}
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: '16px',
              padding: '8px 16px',
              backgroundColor: '#05354D',
              color: '#FFF',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 600,
            }}
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
