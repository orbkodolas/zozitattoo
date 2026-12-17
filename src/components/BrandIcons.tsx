// Márkaikonok saját SVG-vel, mert a lucide új verziói nem tartalmazzák őket.
export function InstagramIcon({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function FacebookIcon({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M15.5 3.5h-2.8a4.2 4.2 0 0 0-4.2 4.2v2.8H5.8v3.6h2.7v6.4h3.7v-6.4h2.9l.7-3.6h-3.6V7.9c0-.7.5-1.2 1.2-1.2h2.1Z" />
    </svg>
  );
}
