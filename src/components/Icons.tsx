import type { SVGProps } from 'react'

function icon(path: React.ReactNode) {
  return function Icon(props: SVGProps<SVGSVGElement>) {
    return (
      <svg
        viewBox="0 0 24 24"
        width={16}
        height={16}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        {...props}
      >
        {path}
      </svg>
    )
  }
}

export const PlusIcon = icon(<path d="M12 5v14M5 12h14" />)
export const XIcon = icon(<path d="M18 6L6 18M6 6l12 12" />)
export const ChevronLeftIcon = icon(<path d="M15 18l-6-6 6-6" />)
export const ChevronRightIcon = icon(<path d="M9 18l6-6-6-6" />)
export const ChevronDownIcon = icon(<path d="M6 9l6 6 6-6" />)
export const TrashIcon = icon(
  <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6" />,
)
export const PencilIcon = icon(
  <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />,
)
export const SettingsIcon = icon(
  <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6" />,
)
export const FilterIcon = icon(<path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" />)
export const CalendarIcon = icon(
  <>
    <rect x="3" y="4" width="18" height="17" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </>,
)
export const BoardIcon = icon(
  <>
    <rect x="3" y="3" width="5" height="16" rx="1" />
    <rect x="10" y="3" width="5" height="12" rx="1" />
    <rect x="17" y="3" width="5" height="8" rx="1" />
  </>,
)
export const CheckIcon = icon(<path d="M20 6L9 17l-5-5" />)
