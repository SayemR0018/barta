export default function Loading() {
  return (
    <main className="page">
      <div className="wrap stack" aria-busy="true" aria-live="polite">
        <p className="row">
          <span className="mint-dot" /> Preparing
        </p>
        <div className="skeleton tall" />
        <div className="skeleton short" />
      </div>
    </main>
  );
}
