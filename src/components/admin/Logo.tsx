/** Admin login-screen logo. */
export const Logo = () => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
    <Mark size={44} />
    <span style={{ fontSize: 26, fontWeight: 700, color: '#172940', letterSpacing: '-0.02em' }}>Lanka Tours</span>
  </div>
)

export const Mark = ({ size = 28 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
    <rect width="32" height="32" rx="8" fill="#6644FF" />
    {/* stylised mountain + sun */}
    <circle cx="21" cy="11" r="3.2" fill="#FFD166" />
    <path d="M5 24l7-10 4.5 6 3-4L27 24z" fill="#fff" />
  </svg>
)
