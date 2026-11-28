export function Mark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="6" fill="#1B2A4A" />
      <path d="M6 23h20" stroke="#3A9FE0" strokeWidth="1.7" />
      <path d="M7 23c2.2-7 4.5-9.2 9-9.2S22.8 16 25 23" fill="none" stroke="#F3F6FA" strokeWidth="1.6" />
    </svg>
  )
}
