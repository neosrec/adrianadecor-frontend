export function Logo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  return (
    <span className={`logo logo-${size}`} aria-label="Adriana Decor">
      <span className="logo-name">
        adriana<i className="logo-dot" />
      </span>
      <span className="logo-pill">decor</span>
    </span>
  )
}
