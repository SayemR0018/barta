"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="page">
      <div className="wrap stack">
        <h1>This page could not be opened.</h1>
        <button type="button" className="btn btn-primary" onClick={() => reset()}>
          Retry
        </button>
      </div>
    </main>
  );
}
