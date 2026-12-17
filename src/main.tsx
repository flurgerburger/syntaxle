import { Component, StrictMode, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

interface ErrorBoundaryState {
  error: Error | null;
}

class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-[#0B0B0D] p-8 font-mono text-sm text-[#F4F4F6]">
          <div className="mx-auto max-w-xl rounded-xl border border-[#E11D48]/50 bg-[#16161B] p-6">
            <h1 className="mb-2 text-base font-bold text-[#FB7185]">
              Syntaxle failed to render
            </h1>
            <pre className="overflow-x-auto whitespace-pre-wrap text-xs text-[#9CA3AF]">
              {this.state.error.message}
              {'\n'}
              {this.state.error.stack}
            </pre>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
