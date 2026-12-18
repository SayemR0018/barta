export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg className="logo-mark" width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect x="3.5" y="5.5" width="19" height="21" rx="3" fill="var(--surface)" stroke="currentColor" strokeWidth="1.4" />
      <path d="M7.5 12h11M7.5 16h8.5M7.5 20h6" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M16.5 5.5 22.5 11.5V26.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <path d="M16.2 5.8V11h5.2" fill="var(--sunk)" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="24.5" cy="23.5" r="5.2" fill="var(--brand-soft)" />
      <circle cx="24.5" cy="23.5" r="3.1" fill="var(--brand)" />
    </svg>
  );
}
