import Link from "next/link";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <p>Saved on this device only. Export a backup to move it.</p>
        <Link href="/privacy">Privacy</Link>
      </div>
    </footer>
  );
}
