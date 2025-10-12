import type { SVGProps } from "react"

export const CoinIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <circle cx="12" cy="12" r="10" />
    <path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4h-6" />
    <path d="M12 18V6" />
  </svg>
)

export const BitcoinPattern = () => {
    return (
        <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full fill-primary/5 dark:fill-primary/10"
        >
        <defs>
            <pattern
            id="bitcoin-pattern"
            width="80"
            height="80"
            patternUnits="userSpaceOnUse"
            patternTransform="translate(0,0) scale(0.5) rotate(45)"
            >
            <path d="M40 80 V0 M0 40 H80" stroke="currentColor" strokeWidth="2" />
            <path d="M40,40 m-20,0 a20,20 0 1,1 40,0 a20,20 0 1,1 -40,0" stroke="currentColor" strokeWidth="4" fill="none" />
            <path d="M32,26 h-2 a2,2 0 0,0 -2,2 v4 a2,2 0 0,0 2,2 h2 m-4,0 h4 a2,2 0 0,0 2,-2 v-4 a2,2 0 0,0 -2,-2 h-4" stroke="currentColor" strokeWidth="3" fill="none" />
            <path d="M30,26 v-2 m0,12 v2" stroke="currentColor" strokeWidth="3" fill="none" />
            </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#bitcoin-pattern)" />
        </svg>
    );
};