import { useEffect, useState } from 'react'
import './App.css'

type Role = 'admin' | 'faculty' | 'student'

type User = {
  id: string
  name: string
  email: string
  role: Role
}

type TimetableEntry = {
  id: string
  userId: string
  date: string
  startTime: string
  endTime: string
  subject: string
  location?: string
}

type Notification = {
  id: string
  message: string
  sentAt: string
  acceptedAt?: string
  dismissedAt?: string
}

type Activity = {
  id: string
  type: string
  details: string
  timestamp: string
}

type DashboardData = {
  user: User
  todaysClasses: TimetableEntry[]
  upcomingEvents: { id: string; title: string; dateTime: string }[]
  recentActivity: Activity[]
  recentNotifications: Notification[]
}

const API_BASE = 'http://localhost:4000'

async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || res.statusText)
  }
  return res.json() as Promise<T>
}

// ─── Icons (inline SVG) ──────────────────────────────────────────────────────

function IconCalendar({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  )
}

function IconBell({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  )
}

function IconActivity({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  )
}

function IconPin({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  )
}

function IconClock({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
    </svg>
  )
}

function IconMapPin({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  )
}

function IconSettings({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14" />
    </svg>
  )
}

function IconHistory({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="1 4 1 10 7 10" />
      <path d="M3.51 15a9 9 0 1 0 .49-4.5" />
    </svg>
  )
}

function IconLogOut({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  )
}

function IconShield({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  )
}

// ─── Role Badge ───────────────────────────────────────────────────────────────

function RoleBadge({ role }: { role: Role }) {
  const config = {
    admin: { bg: 'bg-rose-500/15 border-rose-500/30 text-rose-300', dot: 'bg-rose-400' },
    faculty: { bg: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300', dot: 'bg-emerald-400' },
    student: { bg: 'bg-sky-500/15 border-sky-500/30 text-sky-300', dot: 'bg-sky-400' },
  }[role]

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-600 uppercase tracking-widest ${config.bg}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {role}
    </span>
  )
}

// ─── Spinner ─────────────────────────────────────────────────────────────────

const SPINNER_COLORS: Record<string, string> = {
  indigo: '#818cf8', emerald: '#34d399', amber: '#fbbf24',
  rose: '#fb7185', sky: '#38bdf8', violet: '#a78bfa', cyan: '#22d3ee',
}

function Spinner({ size = 'md', color = 'indigo' }: { size?: 'sm' | 'md' | 'lg'; color?: string }) {
  const sizes = { sm: 'h-4 w-4 border-2', md: 'h-6 w-6 border-2', lg: 'h-8 w-8 border-[3px]' }
  const borderColor = SPINNER_COLORS[color] ?? '#818cf8'
  return (
    <div
      className={`animate-spin rounded-full ${sizes[size]}`}
      style={{ borderColor: 'rgba(255,255,255,0.15)', borderTopColor: borderColor }}
    />
  )
}

// ─── Empty State ──────────────────────────────────────────────────────────────

function EmptyState({ icon, title, subtitle }: { icon: string; title: string; subtitle: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <div className="mb-3 text-4xl opacity-60">{icon}</div>
      <p className="text-sm font-600 text-slate-300 mb-1">{title}</p>
      <p className="text-xs text-slate-500">{subtitle}</p>
    </div>
  )
}

// ─── Card ─────────────────────────────────────────────────────────────────────

type CardAccent = 'indigo' | 'sky' | 'emerald' | 'amber' | 'violet' | 'rose' | 'cyan'

const CARD_ACCENT: Record<CardAccent, { top: string; border: string; icon: string }> = {
  indigo: { top: 'from-indigo-500 to-violet-500', border: 'border-indigo-500/20 hover:border-indigo-500/40', icon: 'text-indigo-400' },
  sky: { top: 'from-sky-400 to-cyan-500', border: 'border-sky-500/20 hover:border-sky-500/40', icon: 'text-sky-400' },
  emerald: { top: 'from-emerald-400 to-teal-500', border: 'border-emerald-500/20 hover:border-emerald-500/40', icon: 'text-emerald-400' },
  amber: { top: 'from-amber-400 to-orange-500', border: 'border-amber-500/20 hover:border-amber-500/40', icon: 'text-amber-400' },
  violet: { top: 'from-violet-400 to-purple-500', border: 'border-violet-500/20 hover:border-violet-500/40', icon: 'text-violet-400' },
  rose: { top: 'from-rose-400 to-pink-500', border: 'border-rose-500/20 hover:border-rose-500/40', icon: 'text-rose-400' },
  cyan: { top: 'from-cyan-400 to-teal-500', border: 'border-cyan-500/20 hover:border-cyan-500/40', icon: 'text-cyan-400' },
}

function Card({
  title,
  icon,
  accent = 'indigo',
  children,
  action,
}: {
  title: string
  icon?: React.ReactNode
  accent?: CardAccent
  children: React.ReactNode
  action?: React.ReactNode
}) {
  const cfg = CARD_ACCENT[accent]
  return (
    <section
      className={`relative flex flex-col overflow-hidden rounded-2xl border bg-white/[0.03] backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 ${cfg.border}`}
      style={{ boxShadow: '0 4px 24px rgba(0,0,0,0.3)' }}
    >
      {/* Top accent line */}
      <div className={`h-[2px] w-full bg-gradient-to-r ${cfg.top} opacity-70`} />

      <div className="flex flex-col flex-1 p-5">
        {/* Card header */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {icon && <span className={`${cfg.icon}`}>{icon}</span>}
            <h3 className="text-sm font-700 text-slate-100 tracking-tight">{title}</h3>
          </div>
          {action && <div>{action}</div>}
        </div>

        {/* Card body */}
        <div className="flex-1">{children}</div>
      </div>
    </section>
  )
}

// ─── Toggle Switch ────────────────────────────────────────────────────────────

function Toggle({ checked, onChange, disabled }: { checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:opacity-50 ${checked ? 'bg-indigo-500' : 'bg-white/10'}`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ${checked ? 'translate-x-4' : 'translate-x-0'}`}
      />
    </button>
  )
}

// ─── Main App ─────────────────────────────────────────────────────────────────

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [view, setView] = useState<'login' | 'register' | 'dashboard'>('login')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    ; (async () => {
      try {
        const data = await api<{ user: User | null }>('/api/me')
        if (data.user) { setUser(data.user); setView('dashboard') }
      } catch (e) { console.error(e) }
    })()
  }, [])

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setLoading(true); setError(null)
    const fd = new FormData(e.currentTarget)
    try {
      const data = await api<{ user: User }>('/api/login', {
        method: 'POST',
        body: JSON.stringify({ email: String(fd.get('email') || ''), password: String(fd.get('password') || '') }),
      })
      setUser(data.user); setView('dashboard')
    } catch (e) { setError((e as Error).message) }
    finally { setLoading(false) }
  }

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setLoading(true); setError(null)
    const fd = new FormData(e.currentTarget)
    try {
      const data = await api<{ user: User }>('/api/register', {
        method: 'POST',
        body: JSON.stringify({
          name: String(fd.get('name') || ''),
          email: String(fd.get('email') || ''),
          password: String(fd.get('password') || ''),
          role: String(fd.get('role') || 'faculty') as Role,
        }),
      })
      setUser(data.user); setView('dashboard')
    } catch (e) { setError((e as Error).message) }
    finally { setLoading(false) }
  }

  const handleLogout = async () => {
    try { await api('/api/logout', { method: 'POST' }); setUser(null); setView('login') }
    catch (e) { console.error(e) }
  }

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(135deg, #05050a 0%, #0d0d18 50%, #05050a 100%)' }}>
      {/* Ambient background blobs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full opacity-20 blur-3xl" style={{ background: 'radial-gradient(circle, #6366f1, transparent)' }} />
        <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full opacity-15 blur-3xl" style={{ background: 'radial-gradient(circle, #8b5cf6, transparent)' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full opacity-5 blur-3xl" style={{ background: 'radial-gradient(circle, #06b6d4, transparent)' }} />
      </div>

      <div className="relative flex min-h-screen flex-col">
        {/* ── Navbar ── */}
        <header className="sticky top-0 z-50" style={{ background: 'rgba(5,5,10,0.85)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-xl text-sm font-800 text-white" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                PT
                <div className="absolute inset-0 rounded-xl opacity-50 blur-md" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }} />
              </div>
              <div>
                <p className="text-sm font-700 text-white leading-none">Periodic Timetable</p>
                <p className="text-[10px] text-slate-500 font-500 mt-0.5">Smart scheduling platform</p>
              </div>
            </div>

            {/* Right side */}
            {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden md:flex items-center gap-3 rounded-xl px-3 py-2" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
                  <div className="flex h-7 w-7 items-center justify-center rounded-lg text-xs font-700 text-white" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-xs font-600 text-slate-200 leading-none">{user.name}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">{user.email}</p>
                  </div>
                  <RoleBadge role={user.role} />
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-600 text-slate-400 transition-all duration-200 hover:text-white hover:bg-white/5"
                >
                  <IconLogOut size={14} />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setView('login')}
                  className={`rounded-lg px-4 py-2 text-xs font-600 transition-all duration-200 ${view === 'login' ? 'text-white bg-white/8' : 'text-slate-400 hover:text-white'}`}
                >
                  Sign in
                </button>
                <button
                  onClick={() => setView('register')}
                  className="rounded-lg px-4 py-2 text-xs font-600 text-white transition-all duration-200 hover:opacity-90"
                  style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
                >
                  Get started
                </button>
              </div>
            )}
          </div>
        </header>

        {/* ── Main Content ── */}
        <main className="flex-1">
          {!user && (
            <div className="mx-auto max-w-7xl px-6 py-12 lg:py-20">
              <div className="grid gap-16 lg:grid-cols-2 lg:gap-24 items-center min-h-[calc(100vh-14rem)]">

                {/* Left — Hero */}
                <div className="space-y-10 animate-fadeIn">
                  <div className="space-y-6">
                    <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-600 text-indigo-300" style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)' }}>
                      <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse" />
                      Smart scheduling for modern institutions
                    </div>

                    <h1 className="text-5xl md:text-6xl font-900 leading-[1.05] tracking-tight">
                      <span className="block text-white">Manage your</span>
                      <span className="block" style={{ background: 'linear-gradient(135deg, #818cf8 0%, #6366f1 40%, #a78bfa 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                        timetables
                      </span>
                      <span className="block text-white">beautifully.</span>
                    </h1>

                    <p className="text-base text-slate-400 max-w-md leading-relaxed font-400">
                      The easiest way to manage schedules, automate reminders, and keep everyone — faculty, students, and admins — perfectly in sync.
                    </p>
                  </div>

                  {/* Feature grid */}
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { icon: '📚', title: 'Smart Scheduling', desc: 'Automated timetables', color: '#6366f1' },
                      { icon: '🔔', title: 'Multi-Channel', desc: 'SMS, voice & web alerts', color: '#8b5cf6' },
                      { icon: '👥', title: 'Role-Based Access', desc: 'Admin, faculty, students', color: '#06b6d4' },
                      { icon: '📊', title: 'Activity Logs', desc: 'Track everything', color: '#10b981' },
                    ].map((f, i) => (
                      <div
                        key={i}
                        className="group rounded-2xl p-4 transition-all duration-300 hover:-translate-y-1 cursor-default"
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
                      >
                        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl text-xl" style={{ background: `${f.color}20` }}>
                          {f.icon}
                        </div>
                        <p className="text-sm font-600 text-slate-200 mb-0.5">{f.title}</p>
                        <p className="text-xs text-slate-500">{f.desc}</p>
                      </div>
                    ))}
                  </div>

                  {/* Social proof */}
                  <div className="flex items-center gap-4 pt-2">
                    <div className="flex -space-x-2">
                      {['#6366f1', '#8b5cf6', '#06b6d4', '#10b981'].map((c, i) => (
                        <div key={i} className="h-8 w-8 rounded-full border-2 border-[#05050a] flex items-center justify-center text-xs font-700 text-white" style={{ background: c }}>
                          {['A', 'F', 'S', 'T'][i]}
                        </div>
                      ))}
                    </div>
                    <div>
                      <p className="text-sm font-600 text-slate-200">Trusted by educators</p>
                      <p className="text-xs text-slate-500">Join hundreds of institutions</p>
                    </div>
                  </div>
                </div>

                {/* Right — Auth Form */}
                <div className="relative">
                  <div className="absolute -inset-4 rounded-3xl opacity-30 blur-2xl" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.3), rgba(139,92,246,0.3))' }} />
                  <div className="relative rounded-2xl p-8" style={{ background: 'rgba(13,13,24,0.9)', border: '1px solid rgba(255,255,255,0.09)', backdropFilter: 'blur(20px)' }}>
                    {/* Form header */}
                    <div className="mb-7">
                      <h2 className="text-2xl font-800 text-white mb-1.5">
                        {view === 'login' ? 'Welcome back' : 'Create account'}
                      </h2>
                      <p className="text-sm text-slate-400">
                        {view === 'login' ? 'Sign in to access your dashboard' : 'Get started in seconds — free forever'}
                      </p>
                    </div>

                    {/* Error */}
                    {error && (
                      <div className="mb-5 rounded-xl px-4 py-3 text-sm font-500 text-rose-300" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)' }}>
                        ⚠️ {error}
                      </div>
                    )}

                    {view === 'login' ? (
                      <form className="space-y-4" onSubmit={handleLogin}>
                        <div>
                          <label className="mb-1.5 block text-xs font-600 text-slate-300">Email address</label>
                          <input
                            name="email" type="email" autoComplete="email"
                            placeholder="you@example.com" required
                            className="input-dark"
                          />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-600 text-slate-300">Password</label>
                          <input
                            name="password" type="password" autoComplete="current-password"
                            placeholder="••••••••" required
                            className="input-dark"
                          />
                        </div>

                        <button
                          type="submit" disabled={loading}
                          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-700 text-white transition-all duration-200 hover:opacity-90 hover:scale-[1.01] disabled:opacity-60 disabled:scale-100"
                          style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}
                        >
                          {loading ? <><Spinner size="sm" /> Signing in...</> : <>Sign in <span>→</span></>}
                        </button>

                        {/* Demo credentials */}
                        <div className="mt-5 rounded-xl p-4" style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)' }}>
                          <p className="text-[10px] font-700 text-indigo-300 uppercase tracking-widest mb-2">Demo credentials</p>
                          <div className="space-y-1 text-xs">
                            <p className="text-slate-400"><span className="text-slate-300 font-600">Email:</span> <code className="text-indigo-300 font-mono">admin@example.com</code></p>
                            <p className="text-slate-400"><span className="text-slate-300 font-600">Password:</span> <code className="text-indigo-300 font-mono">admin123</code></p>
                          </div>
                        </div>
                      </form>
                    ) : (
                      <form className="space-y-4" onSubmit={handleRegister}>
                        <div>
                          <label className="mb-1.5 block text-xs font-600 text-slate-300">Full name</label>
                          <input name="name" placeholder="Jane Doe" required className="input-dark" />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-600 text-slate-300">Email address</label>
                          <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required className="input-dark" />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-600 text-slate-300">Password</label>
                          <input name="password" type="password" autoComplete="new-password" placeholder="Create a strong password" required className="input-dark" />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-600 text-slate-300">Role</label>
                          <select name="role" className="input-dark" style={{ appearance: 'none' }}>
                            <option value="faculty">Faculty Member</option>
                            <option value="student">Student</option>
                          </select>
                        </div>
                        <button
                          type="submit" disabled={loading}
                          className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-700 text-white transition-all duration-200 hover:opacity-90 hover:scale-[1.01] disabled:opacity-60 disabled:scale-100"
                          style={{ background: 'linear-gradient(135deg, #10b981, #06b6d4)' }}
                        >
                          {loading ? <><Spinner size="sm" color="emerald" /> Creating account...</> : <>Create account <span>→</span></>}
                        </button>
                      </form>
                    )}

                    {/* Toggle login/register */}
                    <div className="mt-6 text-center">
                      <button
                        type="button"
                        onClick={() => { setView(view === 'login' ? 'register' : 'login'); setError(null) }}
                        className="text-xs text-slate-500 transition hover:text-slate-300"
                      >
                        {view === 'login' ? "Don't have an account? " : 'Already have an account? '}
                        <span className="font-600 text-indigo-400 hover:text-indigo-300">
                          {view === 'login' ? 'Sign up →' : '← Sign in'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {user && (
            <div className="mx-auto max-w-7xl px-6 py-8">
              <Dashboard user={user} />
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="py-6 text-center" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <p className="text-xs text-slate-600">© 2025 Periodic Timetable System. Built for modern institutions.</p>
        </footer>
      </div>
    </div>
  )
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

function Dashboard({ user }: { user: User }) {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [prefUpdating, setPrefUpdating] = useState(false)
  const [prefs, setPrefs] = useState({ sms: true, voice: false, web: true })
  const [testReminderLoading, setTestReminderLoading] = useState(false)

  useEffect(() => { load() }, [])

  const load = async () => {
    setLoading(true); setError(null)
    try { setData(await api<DashboardData>('/api/dashboard')) }
    catch (e) { setError((e as Error).message) }
    finally { setLoading(false) }
  }

  const updatePrefs = async (next: typeof prefs) => {
    setPrefUpdating(true); setError(null)
    try { await api('/api/preferences', { method: 'POST', body: JSON.stringify(next) }); setPrefs(next) }
    catch (e) { setError((e as Error).message) }
    finally { setPrefUpdating(false) }
  }

  const triggerTestReminder = async () => {
    setTestReminderLoading(true); setError(null)
    try { await api('/api/test-reminder', { method: 'POST' }); await load() }
    catch (e) { setError((e as Error).message) }
    finally { setTestReminderLoading(false) }
  }

  const hour = new Date().getHours()
  const greeting = hour < 12 ? '🌅 Good morning' : hour < 18 ? '☀️ Good afternoon' : '🌙 Good evening'

  return (
    <div className="space-y-8 animate-fadeIn">

      {/* ── Dashboard Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-800 text-white tracking-tight">
            {greeting}, <span style={{ background: 'linear-gradient(135deg, #818cf8, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{user.name}</span>
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {loading ? 'Loading your schedule...' : `${data?.todaysClasses.length || 0} classes scheduled for today`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-xl px-4 py-2.5 text-center" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
            <p className="text-[10px] text-slate-500 font-600 uppercase tracking-widest">Today</p>
            <p className="text-sm font-700 text-white mt-0.5">
              {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </p>
          </div>
        </div>
      </div>

      {/* ── Stats Row ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Today's Classes", value: loading ? '—' : String(data?.todaysClasses.length ?? 0), icon: <IconCalendar size={18} />, color: '#6366f1', bg: 'rgba(99,102,241,0.1)', border: 'rgba(99,102,241,0.2)' },
          { label: 'Notifications', value: loading ? '—' : String(data?.recentNotifications.length ?? 0), icon: <IconBell size={18} />, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.2)' },
          { label: 'Upcoming Events', value: loading ? '—' : String(data?.upcomingEvents.length ?? 0), icon: <IconPin size={18} />, color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)', border: 'rgba(139,92,246,0.2)' },
          { label: 'Activity Items', value: loading ? '—' : String(data?.recentActivity.length ?? 0), icon: <IconActivity size={18} />, color: '#10b981', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.2)' },
        ].map((stat, i) => (
          <div key={i} className="rounded-2xl p-4 transition-all duration-200 hover:-translate-y-0.5" style={{ background: stat.bg, border: `1px solid ${stat.border}` }}>
            <div className="flex items-center justify-between mb-3">
              <span style={{ color: stat.color }}>{stat.icon}</span>
            </div>
            <p className="text-2xl font-800 text-white">{stat.value}</p>
            <p className="text-xs text-slate-500 font-500 mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* ── Main Cards Row 1 ── */}
      <div className="grid lg:grid-cols-3 gap-5">

        {/* Today's Schedule */}
        <Card title="Today's Schedule" icon={<IconCalendar size={15} />} accent="indigo">
          {loading && (
            <div className="flex items-center justify-center py-10">
              <Spinner size="lg" />
            </div>
          )}
          {!loading && (data?.todaysClasses.length === 0) && (
            <EmptyState icon="🎉" title="Free day!" subtitle="No classes scheduled today" />
          )}
          <div className="space-y-2.5 max-h-72 overflow-auto pr-1 custom-scrollbar">
            {data?.todaysClasses.map((c, i) => (
              <div
                key={c.id}
                style={{ animationDelay: `${i * 60}ms`, background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)' }}
                className="animate-fadeIn rounded-xl p-3.5 transition-all duration-200 hover:scale-[1.01]"
              >
                <div className="mb-1.5 flex items-start justify-between">
                  <h4 className="text-sm font-600 text-slate-100">{c.subject}</h4>
                  <span className="rounded-full px-2 py-0.5 text-[10px] font-600 text-indigo-300" style={{ background: 'rgba(99,102,241,0.15)' }}>Today</span>
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <IconClock size={11} /><span>{c.startTime} – {c.endTime}</span>
                  </div>
                  {c.location && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <IconMapPin size={11} /><span>{c.location}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Reminders */}
        <Card
          title="Reminders"
          icon={<IconBell size={15} />}
          accent="amber"
          action={
            <button
              onClick={triggerTestReminder}
              disabled={testReminderLoading}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-600 text-amber-300 transition-all duration-200 hover:bg-amber-500/15 disabled:opacity-50"
              style={{ border: '1px solid rgba(245,158,11,0.3)' }}
            >
              {testReminderLoading ? <Spinner size="sm" color="amber" /> : '+'}
              {testReminderLoading ? 'Sending…' : 'Test'}
            </button>
          }
        >
          {!loading && data?.recentNotifications.length === 0 && (
            <EmptyState icon="📭" title="All clear" subtitle="No new notifications" />
          )}
          <div className="space-y-2.5 max-h-72 overflow-auto pr-1 custom-scrollbar">
            {data?.recentNotifications.map((n, i) => (
              <div
                key={n.id}
                style={{ animationDelay: `${i * 60}ms`, background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.18)' }}
                className="animate-fadeIn rounded-xl p-3.5"
              >
                <p className="text-xs font-500 text-slate-200 mb-1.5 leading-relaxed">{n.message}</p>
                <p className="text-[10px] text-slate-500">{new Date(n.sentAt).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </Card>

        {/* Events */}
        <Card title="Upcoming Events" icon={<IconPin size={15} />} accent="violet">
          {!loading && data?.upcomingEvents.length === 0 && (
            <EmptyState icon="📅" title="No events" subtitle="Check back later" />
          )}
          <div className="space-y-2.5 max-h-72 overflow-auto pr-1 custom-scrollbar">
            {data?.upcomingEvents.map((e, i) => (
              <div
                key={e.id}
                style={{ animationDelay: `${i * 60}ms`, background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.2)' }}
                className="animate-fadeIn rounded-xl p-3.5"
              >
                <p className="text-xs font-600 text-slate-200 mb-1.5">{e.title}</p>
                <p className="text-[10px] text-slate-500">{new Date(e.dateTime).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* ── Main Cards Row 2 ── */}
      <div className="grid lg:grid-cols-3 gap-5">

        {/* Activity Log */}
        <Card title="Activity Log" icon={<IconActivity size={15} />} accent="sky">
          {!loading && data?.recentActivity.length === 0 && (
            <EmptyState icon="📝" title="No activity yet" subtitle="Actions will appear here" />
          )}
          <div className="space-y-2 max-h-72 overflow-auto pr-1 custom-scrollbar">
            {data?.recentActivity.map((a, i) => (
              <div
                key={a.id}
                style={{ animationDelay: `${i * 40}ms`, background: 'rgba(14,165,233,0.07)', border: '1px solid rgba(14,165,233,0.15)' }}
                className="animate-fadeIn flex items-start gap-3 rounded-xl px-3 py-2.5"
              >
                <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-400" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-600 text-slate-200 truncate">
                      {a.type.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </span>
                    <span className="text-[10px] text-slate-600 shrink-0">
                      {new Date(a.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">{a.details}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* History */}
        <Card title="History" icon={<IconHistory size={15} />} accent="cyan">
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl text-2xl" style={{ background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.2)' }}>
              🗂️
            </div>
            <p className="text-sm font-600 text-slate-200 mb-1.5">Complete History</p>
            <p className="text-xs text-slate-500 mb-5 max-w-[180px] leading-relaxed">
              Access detailed logs of all past timetables, notifications, and events
            </p>
            <button
              className="rounded-xl px-4 py-2 text-xs font-600 text-white transition-all duration-200 hover:opacity-90 hover:scale-105"
              style={{ background: 'linear-gradient(135deg, #06b6d4, #0891b2)' }}
            >
              View Full History →
            </button>
          </div>
        </Card>

        {/* Preferences */}
        <Card title="Preferences" icon={<IconSettings size={15} />} accent="emerald">
          <div className="space-y-2.5">
            {[
              { key: 'sms', icon: '📧', title: 'SMS via Email', desc: 'Text notifications' },
              { key: 'voice', icon: '📞', title: 'Voice Call', desc: 'Phone reminders' },
              { key: 'web', icon: '🌐', title: 'Web Push', desc: 'Browser alerts' },
            ].map(({ key, icon, title, desc }) => (
              <div
                key={key}
                className="flex items-center gap-3 rounded-xl px-3 py-3 transition-all duration-200 hover:bg-white/[0.02]"
                style={{ border: '1px solid rgba(255,255,255,0.06)' }}
              >
                <span className="text-base">{icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-600 text-slate-200">{title}</p>
                  <p className="text-[10px] text-slate-500">{desc}</p>
                </div>
                <Toggle
                  checked={prefs[key as keyof typeof prefs]}
                  onChange={(v) => updatePrefs({ ...prefs, [key]: v })}
                  disabled={prefUpdating}
                />
              </div>
            ))}
            {prefUpdating && (
              <div className="flex items-center justify-center gap-2 py-2">
                <Spinner size="sm" color="emerald" />
                <span className="text-xs text-emerald-400 font-500">Saving preferences…</span>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Error banner */}
      {error && (
        <div className="rounded-xl px-4 py-3 flex items-center gap-3" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
          <span className="text-rose-400">⚠️</span>
          <div>
            <p className="text-sm font-600 text-rose-300">Error</p>
            <p className="text-xs text-slate-400">{error}</p>
          </div>
        </div>
      )}

      {/* Admin Panel */}
      {user.role === 'admin' && <AdminPanel onDataChanged={load} />}
    </div>
  )
}

// ─── Admin Panel ──────────────────────────────────────────────────────────────

function AdminPanel({ onDataChanged }: { onDataChanged: () => void }) {
  const [userId, setUserId] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const handleCreateTimetable = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); setSaving(true); setError(null); setSuccess(false)
    const form = e.currentTarget
    const fd = new FormData(form)
    try {
      await api('/api/timetable', {
        method: 'POST',
        body: JSON.stringify({
          userId: String(fd.get('userId') || ''),
          date: String(fd.get('date') || ''),
          startTime: String(fd.get('startTime') || ''),
          endTime: String(fd.get('endTime') || ''),
          subject: String(fd.get('subject') || ''),
          location: String(fd.get('location') || ''),
        }),
      })
      onDataChanged(); form.reset(); setUserId(''); setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (e) { setError((e as Error).message) }
    finally { setSaving(false) }
  }

  return (
    <div className="relative overflow-hidden rounded-2xl p-6" style={{ background: 'rgba(239,68,68,0.04)', border: '1px solid rgba(239,68,68,0.15)' }}>
      {/* Decorative blobs */}
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-10 blur-3xl" style={{ background: '#ef4444' }} />
      <div className="pointer-events-none absolute -left-16 -bottom-16 h-48 w-48 rounded-full opacity-10 blur-3xl" style={{ background: '#8b5cf6' }} />

      <div className="relative">
        {/* Panel header */}
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl text-lg" style={{ background: 'linear-gradient(135deg, rgba(239,68,68,0.2), rgba(139,92,246,0.2))', border: '1px solid rgba(239,68,68,0.3)' }}>
            <IconShield size={18} />
          </div>
          <div>
            <h3 className="text-base font-700 text-white flex items-center gap-2">
              Admin Controls
              <span className="rounded-full px-2 py-0.5 text-[10px] font-600 text-rose-300" style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.25)' }}>
                Admin only
              </span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Create and manage timetable entries</p>
          </div>
        </div>

        <form onSubmit={handleCreateTimetable} className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-600 text-slate-400 uppercase tracking-wide">User ID</label>
              <input
                name="userId" value={userId} onChange={e => setUserId(e.target.value)}
                placeholder="e.g. abc123-def-456" required
                className="input-dark"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-600 text-slate-400 uppercase tracking-wide">Date</label>
              <input type="date" name="date" required className="input-dark" />
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-600 text-slate-400 uppercase tracking-wide">Start time</label>
              <input type="time" name="startTime" required className="input-dark" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-600 text-slate-400 uppercase tracking-wide">End time</label>
              <input type="time" name="endTime" required className="input-dark" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-600 text-slate-400 uppercase tracking-wide">Subject</label>
              <input name="subject" placeholder="Mathematics" required className="input-dark" />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-600 text-slate-400 uppercase tracking-wide">
              Location <span className="text-slate-600 normal-case tracking-normal">(optional)</span>
            </label>
            <input name="location" placeholder="Room 204, Building A" className="input-dark" />
          </div>

          <div className="flex items-center justify-between pt-2">
            {success && (
              <span className="text-xs font-600 text-emerald-400 flex items-center gap-1.5">
                ✓ Class added successfully
              </span>
            )}
            {!success && <span />}
            <button
              type="submit" disabled={saving}
              className="flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-600 text-white transition-all duration-200 hover:opacity-90 hover:scale-[1.02] disabled:opacity-60 disabled:scale-100"
              style={{ background: 'linear-gradient(135deg, #ef4444, #8b5cf6)' }}
            >
              {saving ? <><Spinner size="sm" color="rose" /> Creating…</> : '+ Add Class'}
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-4 rounded-xl px-4 py-3 text-xs font-500 text-rose-300" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
            {error}
          </div>
        )}
      </div>
    </div>
  )
}

export default App
