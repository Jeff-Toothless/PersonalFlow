import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>
const base = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }

export const HomeIcon = (p: IconProps) => <svg {...base} {...p}><path d="m3 11 9-8 9 8"/><path d="M5 10v11h14V10M9 21v-7h6v7"/></svg>
export const TasksIcon = (p: IconProps) => <svg {...base} {...p}><rect x="3" y="3" width="18" height="18" rx="3"/><path d="m7 12 2 2 4-4M15 10h2M15 14h2"/></svg>
export const CalendarIcon = (p: IconProps) => <svg {...base} {...p}><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>
export const StudyIcon = (p: IconProps) => <svg {...base} {...p}><path d="m3 6 9-3 9 3-9 3-9-3Z"/><path d="M7 8v6c0 2 2.2 4 5 4s5-2 5-4V8M21 6v8"/></svg>
export const InboxIcon = (p: IconProps) => <svg {...base} {...p}><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>
export const TomorrowIcon = (p: IconProps) => <svg {...base} {...p}><circle cx="10" cy="12" r="4"/><path d="M10 2v2M10 20v2M2 12h2M4.3 6.3l1.4 1.4M4.3 17.7l1.4-1.4M18 8l4 4-4 4M14 12h8"/></svg>
export const DataIcon = (p: IconProps) => <svg {...base} {...p}><path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2"/></svg>
export const PlusIcon = (p: IconProps) => <svg {...base} {...p}><path d="M12 5v14M5 12h14"/></svg>
export const EditIcon = (p: IconProps) => <svg {...base} {...p}><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></svg>
export const TrashIcon = (p: IconProps) => <svg {...base} {...p}><path d="M3 6h18M8 6V4h8v2M19 6l-1 15H6L5 6M10 11v5M14 11v5"/></svg>
export const CheckIcon = (p: IconProps) => <svg {...base} {...p}><path d="m5 12 4 4L19 6"/></svg>
export const ClockIcon = (p: IconProps) => <svg {...base} {...p}><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
export const ChevronLeftIcon = (p: IconProps) => <svg {...base} {...p}><path d="m15 18-6-6 6-6"/></svg>
export const ChevronRightIcon = (p: IconProps) => <svg {...base} {...p}><path d="m9 18 6-6-6-6"/></svg>
export const CloseIcon = (p: IconProps) => <svg {...base} {...p}><path d="m6 6 12 12M18 6 6 18"/></svg>
