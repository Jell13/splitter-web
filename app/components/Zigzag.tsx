import { useId } from "react";

// The torn bottom edge of a paper receipt. Put it straight under a block
// with square bottom corners; it takes that block's color from `className`
// (e.g. "text-card" or "text-ink").
export default function Zigzag({ className = "" }: { className?: string }) {
  // useId can contain characters url(#…) does not accept, so strip them
  const id = `zz${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg
      aria-hidden="true"
      width="100%"
      height="10"
      className={`block ${className}`}
    >
      <defs>
        <pattern id={id} width="14" height="10" patternUnits="userSpaceOnUse">
          <path d="M0 0h14L7 9z" fill="currentColor" />
        </pattern>
      </defs>
      <rect width="100%" height="10" fill={`url(#${id})`} />
    </svg>
  );
}
