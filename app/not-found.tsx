import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page">
      <div className="wrap measure stack">
        <p className="eyebrow">404</p>
        <h1>That page is not here.</h1>
        <p className="lede">The address does not match a page in BartaFlow.</p>
        <Link className="btn btn-primary" href="/">
          Back home
        </Link>
      </div>
    </main>
  );
}
