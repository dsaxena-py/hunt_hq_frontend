"use client";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-6 dark:border-red-900 dark:bg-red-950">
      <p className="font-medium text-red-800 dark:text-red-300">Something went wrong</p>
      <p className="mt-1 text-sm text-red-700 dark:text-red-400">{error.message}</p>
      <button
        onClick={reset}
        className="mt-4 rounded-lg border border-red-300 px-3 py-1.5 text-sm text-red-800 hover:bg-red-100 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-900"
      >
        Try again
      </button>
    </div>
  );
}
