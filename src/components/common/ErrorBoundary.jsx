import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 40, fontFamily: 'sans-serif', maxWidth: 800, margin: '40px auto', background: '#fff', borderRadius: 16, border: '1px solid #f2cfcf' }}>
          <h2 style={{ color: '#7a2e2e', fontSize: 24, marginBottom: 8 }}>Something went wrong</h2>
          <p style={{ color: '#56626f', fontSize: 14, marginBottom: 16 }}>An unexpected runtime error occurred while rendering SlotBite:</p>
          <pre style={{ background: '#f8f4ec', color: '#1f2a33', padding: 16, borderRadius: 8, fontSize: 13, overflowX: 'auto' }}>
            {this.state.error && this.state.error.toString()}
          </pre>
          {this.state.errorInfo && (
            <pre style={{ background: '#f8f4ec', color: '#56626f', padding: 16, borderRadius: 8, fontSize: 11, overflowX: 'auto', marginTop: 12 }}>
              {this.state.errorInfo.componentStack}
            </pre>
          )}
          <button
            onClick={() => {
              localStorage.clear();
              window.location.reload();
            }}
            style={{ marginTop: 20, padding: '10px 20px', background: '#2f6f62', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 'bold' }}
          >
            Clear LocalStorage & Reload Demo
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

