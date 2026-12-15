import { Component, type ErrorInfo, type ReactNode } from "react";

// `fallback` replaces the full-screen error, for example `null` to hide
// just one part of a page when it fails.
type Props = { children: ReactNode; fallback?: ReactNode };
type State = { hasError: boolean };

// React catches render crashes only in a class component; there is no hook for it.
export class ErrorBoundary extends Component<Props, State> {
    state: State = { hasError: false };

    static getDerivedStateFromError(): State {
        return { hasError: true };
    }

    componentDidCatch(error: Error, info: ErrorInfo) {
        console.error("The app crashed:", error, info.componentStack);
    }

    render() {
        if (!this.state.hasError) return this.props.children;
        if (this.props.fallback !== undefined) return this.props.fallback;

        return (
            <main className="min-h-screen flex flex-col items-center justify-center text-center px-6">
                <h1 className="text-smTtl font-bold font-serif text-coffee-900">Something went wrong. Please reload.</h1>
                <button
                    type="button"
                    className="flRound_dark_btn mt-8"
                    onClick={() => window.location.reload()}
                >
                    Reload
                </button>
            </main>
        );
    }
}
