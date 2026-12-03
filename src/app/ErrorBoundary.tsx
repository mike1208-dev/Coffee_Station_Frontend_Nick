import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode };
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
