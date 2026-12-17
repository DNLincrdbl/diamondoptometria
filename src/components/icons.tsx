import type { SVGProps } from "react";

export const Arrow = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" {...p}>
    <path d="M2 8h11m0 0L8.5 3.5M13 8l-4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const ArrowLeft = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" {...p}>
    <path d="M14 8H3m0 0 4.5-4.5M3 8l4.5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const Plus = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" {...p}>
    <path d="M8 2v12M2 8h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);
export const Close = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true" {...p}>
    <path d="M3 3l10 10M13 3 3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

/** A Diamond Optometria gyémánt-jele (az eredeti logó jelképe). */
export const Mark = (p: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 32 32" aria-hidden="true" {...p}>
    <path
      fill="#ff6665"
      d="M16.3 28.2 3.3 7.4l3.2-4.8h18.8l4.3 5.6 2-1.6-5-6.6H5.2L.3 7.3 15.7 32l1.1-.9c.4-.3 10.5-8.4 10.5-16.6 0-3.6-.8-6.1-2.3-7.4-1.2-1-2.4-1.1-2.7-1.1h-16v2.5h8.6v11.7l2.5 4.5V8.6h5.1s.5 0 1 .5 1.4 1.9 1.4 5.5c-.2 5.4-6.1 11.3-8.6 13.6"
    />
  </svg>
);

export function Brand({ small = true }: { small?: boolean }) {
  return (
    <>
      <Mark />
      <span>
        Diamond{small && <small> Optometria</small>}
      </span>
    </>
  );
}
