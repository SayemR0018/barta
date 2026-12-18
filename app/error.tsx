"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="page">
      <div className="wrap measure stack">
        <p className="eyebrow">Error</p>
        <h1>This page could not be opened.</h1>
        <p className="lede">Your drafts are still on this device. Try the page again.</p>
        <button type="button" className="btn btn-primary" onClick={() => reset()}>
          Retry
        </button>
      </div>
    </main>
  );
}
