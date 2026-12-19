import type { ToolId } from '../../shared/tools'

const drawings = {
  occupation: (
    <>
      <path d="M9 51h36l2 5H6z" fill="#a76c54" />
      <rect x="11" y="46" width="31" height="5" rx="2" fill="#f5bd81" />
      <g transform="rotate(-42 31 29)">
        <rect x="23" y="25" width="34" height="8" rx="3" fill="#cd8152" />
        <path d="M39 27h13" stroke="#ffe8ac" />
        <rect x="14" y="14" width="18" height="30" rx="2" fill="#d78854" />
        <path d="M14 23h18v12H14Z" fill="#ffda71" />
        <rect x="11" y="11" width="24" height="6" rx="2" fill="#ffc687" />
        <rect x="11" y="41" width="24" height="6" rx="2" fill="#ffc687" />
      </g>
      <path d="m41 8-3 6m12-1-6 5m10 4-7 1" />
    </>
  ),
  values: (
    <>
      <g transform="rotate(-13 31 31)">
        <rect x="10" y="11" width="33" height="42" rx="3" fill="#95cdef" />
      </g>
      <g transform="rotate(10 33 32)">
        <rect x="20" y="10" width="33" height="44" rx="3" fill="#ffeed3" />
        <path d="M36.5 26c-7-10-20 1 0 15 20-14 7-25 0-15Z" fill="#ff8a89" />
        <path d="M25 16h3m17 32h3" />
      </g>
      <path d="M12 6v10m-5-5h10" stroke="#d69238" />
    </>
  ),
  weather: (
    <>
      <circle cx="39" cy="24" r="13" fill="#ffd469" />
      <path d="M39 4v3m14 3-2 3m8 11h-3M24 10l3 3M55 37l-3-2" />
      <path fill="#bce4fc" d="M16 53A10 10 0 0 1 15 33a14 14 0 0 1 28 1 10 10 0 0 1 2 19Z" />
      <path d="M16 37a5 5 0 0 0-5 5m9-10a9 9 0 0 1 8-7" stroke="white" />
      <path d="M22 40v2m15-2v2m-10 2q3 4 6 0" />
    </>
  ),
  pachinko: (
    <>
      <rect x="9" y="7" width="46" height="51" rx="4" fill="#afc7fb" />
      <rect x="14" y="12" width="36" height="34" rx="1" fill="#f1f6ff" />
      {[0, 1, 2].map((row) =>
        [0, 1, 2].map((col) => (
          <circle
            key={row * 3 + col}
            cx={20 + col * 10 + (row % 2) * 5}
            cy={22 + row * 9}
            r="1.5"
            fill="#37558e"
            strokeWidth="1"
          />
        )),
      )}
      <circle cx="33" cy="14" r="6" fill="#ff8873" />
      <path d="M31 12h1" stroke="white" />
      <path d="M14 46h12v7H14Z" fill="#ffe287" />
      <path d="M26 46h12v7H26Z" fill="#ffa7ac" />
      <path d="M38 46h12v7H38Z" fill="#95e2cd" />
    </>
  ),
  groups: (
    <>
      <path d="M5 44v-6a12 12 0 0 1 24 0v6z" fill="#efabcb" />
      <circle cx="17" cy="21" r="9" fill="#ffe3c2" />
      <path d="M35 44v-6a12 12 0 0 1 24 0v6z" fill="#9ad6ea" />
      <circle cx="47" cy="21" r="9" fill="#ffe3c2" />
      <path d="M17 56v-6a15 15 0 0 1 30 0v6z" fill="#92dabb" />
      <circle cx="32" cy="32" r="11" fill="#ffe3c2" />
      <path d="M28 32v1m8-1v1m-6 5h4" />
    </>
  ),
  timer: (
    <>
      <path d="M20 49l-5 7m29-7 5 7M32 15V6m-4 0h8" strokeWidth="4" />
      <path d="M6 22Q5 5 22 8Zm52 0Q59 5 42 8Z" fill="#ffd16c" />
      <circle cx="32" cy="34" r="23" fill="#ff9983" />
      <circle cx="32" cy="34" r="18" fill="#fff5df" />
      <path d="M32 22v12l9 5" />
      <circle cx="32" cy="34" r="2" fill="#ffd16c" />
    </>
  ),
}

export function ToolIcon({ id }: { id: ToolId }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      className="size-12 shrink-0 sm:size-14 dark:drop-shadow-[0_0_1px_#fff]"
      fill="none"
      stroke="#172958"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {drawings[id]}
    </svg>
  )
}
