import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex h-dvh w-screen items-center justify-center bg-[#031926] p-4 text-white">
          <div className="comic-panel max-w-md rounded-2xl bg-[#07263a] p-6 text-center">
            <div className="comic-caption mx-auto mb-3 inline-block -rotate-2 rounded-lg bg-rose-400 px-3 py-1 font-display text-xs font-black uppercase text-slate-950">
              UPS! / OOPS!
            </div>
            <h1 className="font-display text-xl font-black text-amber-300">
              Coś poszło nie tak / Something went wrong
            </h1>
            <p className="mt-2 text-xs text-slate-200 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="comic-panel-sm mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-amber-300 px-5 font-display text-sm font-black uppercase text-slate-950 hover:brightness-105 cursor-pointer"
            >
              Odśwież grę / Reload
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
