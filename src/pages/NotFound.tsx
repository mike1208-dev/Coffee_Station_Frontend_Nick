import { Link } from "react-router-dom";

export const NotFound = () => {
    return (
        <main className="pt-24 sm:pt-32 pb-16 sm:pb-20 min-h-screen flex flex-col items-center justify-center text-center px-6">
            <h1 className="text-smTtl font-bold font-serif text-coffee-900">Page not found</h1>
            <p className="text-coffee-800 mt-4 max-w-md">
                The page you are looking for does not exist or has moved.
            </p>
            <Link to="/" className="flRound_dark_btn mt-8">
                Back to Home
            </Link>
        </main>
    );
};
