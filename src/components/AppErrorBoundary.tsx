import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Official181RedirectCard } from './Official181RedirectCard';

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('NivaranIQ workspace rendering failed:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center gap-4 bg-[#FFFFFF] p-6 text-[#000000]">
          <h1 className="text-lg font-bold">The workspace could not be loaded.</h1>
          <p className="text-sm">Reload the page or continue through the official CM Helpline 181.</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-md bg-[#0B3D91] px-3 py-2 text-sm font-bold text-[#FFFFFF]"
            >
              Reload
            </button>
            <a
              href="https://cmhelpline.mp.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md bg-[#D95300] px-3 py-2 text-sm font-bold text-[#FFFFFF]"
            >
              Official 181 Portal
            </a>
            <a
              href="tel:181"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md bg-[#046A38] px-3 py-2 text-sm font-bold text-[#FFFFFF]"
            >
              Call 181
            </a>
          </div>
          <Official181RedirectCard reason="error" />
        </main>
      );
    }

    return this.props.children;
  }
}
