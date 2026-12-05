import { Link, NavLink } from 'react-router-dom'

export const Phone = ({ children, className = '' }) => (
  <div className={`mx-auto min-h-screen w-full max-w-[430px] bg-cream shadow-xl relative ${className}`}>{children}</div>
)

const variants = {
  primary: 'bg-leaf text-white btn3d',
  soft: 'bg-mint text-forest',
  danger: 'bg-red-600 text-white',
  ghost: 'bg-transparent text-forest underline',
}
export function Btn({ to, variant = 'primary', className = '', ...p }) {
  const cls = `block w-full rounded-2xl px-4 py-3.5 text-center text-sm font-extrabold uppercase tracking-wide ${variants[variant]} ${className}`
  return to ? <Link to={to} className={cls} {...p} /> : <button className={cls} {...p} />
}

export const Chip = ({ tone = 'mint', children }) => {
  const t = { mint: 'bg-mint text-forest', sun: 'bg-sun/30 text-amber-800', red: 'bg-red-100 text-red-700', green: 'bg-leaf/20 text-forest' }[tone]
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${t}`}>{children}</span>
}

export const Card = ({ className = '', ...p }) => (
  <div className={`rounded-3xl border border-leaf/20 bg-white p-4 shadow-sm ${className}`} {...p} />
)

export const Logo = () => (
  <div className="flex items-center gap-2 font-extrabold text-forest">
    <svg width="26" height="26" viewBox="0 0 24 24" fill="#58b947"><path d="M12 22c-1-6-6-8-6-14 4 0 6 2 6 5 0-4 2-8 7-9 1 7-2 12-7 18z"/></svg>
    LestariBasa
  </div>
)

export function Field({ label, error, ...p }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-extrabold text-forest">{label}</span>
      <input className={`w-full rounded-2xl border-2 bg-white px-4 py-3 text-sm outline-none focus:border-leaf ${error ? 'border-red-400' : 'border-leaf/30'}`} {...p} />
      {error && <span className="mt-1 block text-xs font-bold text-red-600">{error}</span>}
    </label>
  )
}

export function Sheet({ open, onClose, children }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50" onClick={onClose}>
      <div className="w-full max-w-[430px] rounded-t-3xl bg-white p-5 pb-8" onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  )
}

export function Nav({ items }) {
  return (
    <nav className="fixed bottom-0 left-1/2 z-40 flex w-full max-w-[430px] -translate-x-1/2 border-t border-leaf/20 bg-white">
      {items.map(([to, icon, label, off]) =>
        off ? (
          <span key={label} className="flex-1 py-2 text-center text-[11px] font-bold text-gray-300">{icon}<br />{label}</span>
        ) : (
          <NavLink key={to} to={to} end className={({ isActive }) => `flex-1 py-2 text-center text-[11px] font-extrabold ${isActive ? 'text-leaf' : 'text-gray-400'}`}>{icon}<br />{label}</NavLink>
        ),
      )}
    </nav>
  )
}
