import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <p>Kept on this device only.</p>
        <nav className="footer-links" aria-label="Footer">
          <Link href="/privacy">Privacy</Link>
          <a href="https://github.com/SayemR0018/barta">GitHub</a>
        </nav>
      </div>
    </footer>
  );
}
