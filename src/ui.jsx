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

export function Field({ label, error, hint, ...p }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-extrabold text-forest">{label}</span>
      <input className={`w-full rounded-2xl border-2 bg-white px-4 py-3 text-sm outline-none focus:border-leaf ${error ? 'border-red-400' : 'border-leaf/30'}`} {...p} />
      {hint && <span className="mt-1 block text-xs font-normal text-gray-500">{hint}</span>}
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
    <nav aria-label="Navigasi utama" className="fixed bottom-0 left-1/2 z-40 flex w-full max-w-[430px] -translate-x-1/2 border-t border-leaf/20 bg-white px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_18px_rgba(47,103,53,0.06)]">
      {items.map(([to, icon, label, off]) => {
        const Icon = icon
        const contents = (
          <>
            {typeof icon === 'string' ? <span aria-hidden="true" className="text-xl leading-6">{icon}</span> : <Icon aria-hidden="true" size={22} strokeWidth={2} />}
            <span>{label}</span>
          </>
        )
        return off ? (
          <span key={label} aria-disabled="true" className="flex flex-1 flex-col items-center gap-1 py-2 text-[10px] font-bold text-gray-300">{contents}</span>
        ) : (
          <NavLink key={to} to={to} end className={({ isActive }) => `flex flex-1 flex-col items-center gap-1 py-2 text-[10px] font-extrabold transition-colors ${isActive ? 'text-leaf' : 'text-gray-400 hover:text-forest'}`}>{contents}</NavLink>
        )
      })}
    </nav>
  )
}
