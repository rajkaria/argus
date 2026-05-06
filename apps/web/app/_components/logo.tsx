export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <circle cx="12" cy="12" r="11" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" />
      <circle cx="12" cy="12" r="6.5" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1" />
      <circle cx="12" cy="12" r="2.5" fill="var(--color-accent)" />
      <circle cx="12" cy="12" r="0.9" fill="var(--color-bg)" />
    </svg>
  );
}
