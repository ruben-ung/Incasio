/** Wordmark from the approved comp: "incasio" with a small blue angled tick off the "o". */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`wordmark ${className}`}>
      incasio
      <svg className="logo-tick" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
        <path d="M2.5 1.75H10.25V9.5" fill="none" stroke="var(--accent)" strokeWidth="2.6" strokeLinecap="square" />
      </svg>
    </span>
  );
}
