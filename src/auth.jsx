import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { isSupabaseConfigured, supabase } from './lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [error, setError] = useState('')

  const loadProfile = useCallback(async (userId) => {
    const { data, error: profileError } = await supabase
      .from('profiles')
      .select('id,nama,peran,xp,streak,aktif,bahasa,target_menit')
      .eq('id', userId)
      .maybeSingle()

    if (profileError) {
      setProfile(null)
      setError(profileError.message)
      setLoading(false)
      return null
    }

    if (!data) {
      setProfile(null)
      setError('Profil akun belum tersedia. Jalankan SQL setup Supabase lalu masuk kembali.')
      setLoading(false)
      return null
    }

    setProfile(data)
    setError(data.aktif ? '' : 'Akun ini sedang dinonaktifkan. Hubungi administrator.')
    setLoading(false)
    return data
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false)
      return undefined
    }

    let active = true
    const readProfile = async (userId) => {
      const { data, error: profileError } = await supabase
        .from('profiles')
        .select('id,nama,peran,xp,streak,aktif,bahasa,target_menit')
        .eq('id', userId)
        .maybeSingle()
      if (!active) return
      if (profileError) {
        setProfile(null)
        setError(profileError.message)
      } else if (!data) {
        setProfile(null)
        setError('Profil akun belum tersedia. Jalankan SQL setup Supabase lalu masuk kembali.')
      } else {
        setProfile(data)
        setError(data.aktif ? '' : 'Akun ini sedang dinonaktifkan. Hubungi administrator.')
      }
      setLoading(false)
    }

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
      if (!nextSession) {
        setProfile(null)
        setError('')
        setLoading(false)
        return
      }
      setLoading(true)
      window.setTimeout(() => { void readProfile(nextSession.user.id) }, 0)
    })

    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return
      if (sessionError) {
        setError(sessionError.message)
        setLoading(false)
        return
      }
      setSession(data.session)
      if (data.session) void readProfile(data.session.user.id)
      else setLoading(false)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const value = useMemo(() => ({
    session,
    profile,
    loading,
    error,
    loadProfile,
    configured: isSupabaseConfigured,
  }), [session, profile, loading, error, loadProfile])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}

export function RequireAuth({ children, roles }) {
  const { session, profile, loading, error, configured } = useAuth()
  const location = useLocation()

  if (!configured) {
    return <SetupNotice message="Aplikasi belum terhubung ke Supabase. Salin .env.example menjadi .env.local, isi URL dan anon key dari project Supabase, lalu jalankan ulang server." />
  }
  if (loading) return <SetupNotice message="Memeriksa sesi akun…" />
  if (!session) return <Navigate to="/masuk" replace state={{ from: location }} />
  if (error) return <SetupNotice message={error} />
  if (!profile) return <SetupNotice message="Profil akun tidak dapat dimuat." />
  if (roles && !roles.includes(profile.peran)) return <Navigate to={profile.peran === 'admin' ? '/admin' : '/belajar'} replace />
  return children
}

export function SetupNotice({ message }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-[430px] flex-col justify-center bg-cream px-6 text-center">
      <div className="rounded-3xl bg-white p-6 shadow-sm">
        <p className="text-4xl">🌿</p>
        <h1 className="mt-3 text-xl font-extrabold text-forest">LestariBasa</h1>
        <p role="status" className="mt-2 text-sm leading-6 text-gray-600">{message}</p>
      </div>
    </main>
  )
}
