/** 달과 달무리. 탭 아이콘과 공유 이미지도 이 모양을 쓴다. */
export function BrandMark({ size = 32, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true" className={className}>
      <circle cx="20" cy="20" r="18.4" fill="none" stroke="currentColor" strokeWidth="1.2" opacity=".55" />
      <circle cx="20" cy="20" r="9" fill="currentColor" />
    </svg>
  )
}
