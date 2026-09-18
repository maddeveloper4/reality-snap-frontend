import React from 'react';
import { FiAlertTriangle, FiRefreshCcw } from 'react-icons/fi';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[400px] flex items-center justify-center p-6 bg-slate-50 dark:bg-[#112240] rounded-3xl m-4 border border-slate-200 dark:border-white/5">
          <div className="max-w-md text-center">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiAlertTriangle size={32} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-[#F5F7F6] mb-2">Something went wrong</h2>
            <p className="text-slate-500 dark:text-[#B8CDF4] mb-8">
              We've encountered an unexpected error displaying this section. Please try refreshing the page.
            </p>
            <button
              onClick={() => {
                this.setState({ hasError: false });
                window.location.reload();
              }}
              className="inline-flex items-center gap-2 px-6 py-3 bg-brand-600 text-white rounded-xl hover:bg-brand-700 transition-colors font-medium shadow-sm shadow-brand-500/20"
            >
              <FiRefreshCcw size={18} />
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
