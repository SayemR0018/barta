import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page">
      <div className="wrap stack">
        <h1>That page is not here.</h1>
        <Link className="btn btn-primary" href="/">
          Back home
        </Link>
      </div>
    </main>
  );
}
