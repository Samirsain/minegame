'use client'
import { useEffect, useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'

type Tab = 'users' | 'deposits' | 'withdrawals' | 'bets'

const fmt = (n: number) => '₹' + (n || 0).toLocaleString('en-IN')
const fmtDate = (d: string) =>
  new Date(d).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })

const badge = (status: string) => {
  const map: Record<string, { bg: string; color: string }> = {
    completed: { bg: '#EAF3DE', color: '#3B6D11' },
    pending:   { bg: '#FAEEDA', color: '#854F0B' },
    processing:{ bg: '#EBF4FF', color: '#1E40AF' },
    rejected:  { bg: '#FCEBEB', color: '#A32D2D' },
    failed:    { bg: '#FCEBEB', color: '#A32D2D' },
    created:   { bg: '#F1EFE8', color: '#5F5E5A' },
    active:    { bg: '#EAF3DE', color: '#3B6D11' },
    inactive:  { bg: '#F1EFE8', color: '#5F5E5A' },
    win:       { bg: '#EAF3DE', color: '#3B6D11' },
    loss:      { bg: '#FCEBEB', color: '#A32D2D' },
    manual:    { bg: '#EEF2FF', color: '#3730A3' },
  }
  const s = map[status] || { bg: '#F1EFE8', color: '#5F5E5A' }
  return (
    <span style={{
      padding: '2px 10px', borderRadius: 20,
      fontSize: 11, fontWeight: 600,
      background: s.bg, color: s.color,
    }}>{status}</span>
  )
}

const th = (label: string) => (
  <th key={label} style={{
    textAlign: 'left', padding: '10px 12px',
    fontWeight: 700, fontSize: 11, color: '#444',
    whiteSpace: 'nowrap', background: '#f5f5f5',
    position: 'sticky', top: 0, zIndex: 2,
  }}>{label}</th>
)

const td = (content: React.ReactNode, mono = false) => (
  <td style={{
    padding: '11px 12px', fontSize: 13, color: '#111',
    fontFamily: mono ? 'monospace' : undefined,
    borderBottom: '1px solid #ebebeb',
  }}>{content}</td>
)

// ── Manual Deposit Modal ─────────────────────────────────────────────────
function ManualDepositModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [mobile, setMobile] = useState('')
  const [amount, setAmount] = useState('')
  const [utrNumber, setUtrNumber] = useState('')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(''); setSuccess('')
    if (!mobile || !amount) { setError('Mobile and amount are required'); return }
    setLoading(true)
    try {
      const res = await fetch('/api/admin/deposits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile, amount: Number(amount), utrNumber, note }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error || 'Failed'); setLoading(false); return }
      setSuccess(data.message)
      setTimeout(() => { onSuccess(); onClose() }, 1500)
    } catch (e: any) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '10px 12px', border: '1.5px solid #e0e0e0',
    borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box',
    fontFamily: 'system-ui', background: '#fafafa', color: '#111',
  }

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
        backdropFilter: 'blur(4px)', zIndex: 100,
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        onClick={e => e.stopPropagation()}
        style={{
          background: '#fff', borderRadius: 16, padding: 28,
          width: '100%', maxWidth: 440, boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 17 }}>💳 Manual Deposit</div>
            <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>Credit wallet balance directly</div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#999' }}>✕</button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: '#666', display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              User Mobile *
            </label>
            <input
              value={mobile} onChange={e => setMobile(e.target.value)}
              placeholder="10-digit mobile number"
              type="tel" maxLength={10}
              style={inputStyle} required
            />
          </div>
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: '#666', display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Amount (₹) *
            </label>
            <input
              value={amount} onChange={e => setAmount(e.target.value)}
              placeholder="e.g. 500"
              type="number" min={1}
              style={inputStyle} required
            />
          </div>
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: '#666', display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              UTR / Reference Number
            </label>
            <input
              value={utrNumber} onChange={e => setUtrNumber(e.target.value)}
              placeholder="Bank UTR or UPI Ref (optional)"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={{ fontSize: 11, fontWeight: 600, color: '#666', display: 'block', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Note
            </label>
            <input
              value={note} onChange={e => setNote(e.target.value)}
              placeholder="Reason (optional)"
              style={inputStyle}
            />
          </div>

          {error && (
            <div style={{ padding: '10px 14px', background: '#FCEBEB', borderRadius: 8, color: '#A32D2D', fontSize: 13, fontWeight: 500 }}>
              ❌ {error}
            </div>
          )}
          {success && (
            <div style={{ padding: '10px 14px', background: '#EAF3DE', borderRadius: 8, color: '#3B6D11', fontSize: 13, fontWeight: 500 }}>
              ✅ {success}
            </div>
          )}

          <button
            type="submit" disabled={loading}
            style={{
              padding: '12px', background: loading ? '#ccc' : '#f97316',
              color: '#fff', border: 'none', borderRadius: 10,
              fontWeight: 700, fontSize: 14, cursor: loading ? 'default' : 'pointer',
              marginTop: 4, letterSpacing: '0.03em',
            }}
          >
            {loading ? 'Processing…' : '✅ Credit Wallet'}
          </button>
        </form>
      </motion.div>
    </motion.div>
  )
}

// ── Main Admin Page ──────────────────────────────────────────────────────
export default function AdminPage() {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('users')
  const [stats, setStats] = useState<any>(null)
  const [users, setUsers] = useState<any[]>([])
  const [orders, setOrders] = useState<any[]>([])
  const [withdrawals, setWithdrawals] = useState<any[]>([])
  const [bets, setBets] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date())
  const [showManualDeposit, setShowManualDeposit] = useState(false)
  const [sseConnected, setSseConnected] = useState(false)
  const [toast, setToast] = useState<{ msg: string; color: string } | null>(null)
  const [newOrderIds, setNewOrderIds] = useState<Set<string>>(new Set())
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const toastRef = useRef<NodeJS.Timeout | null>(null)

  const fetchAll = useCallback(async () => {
    setLoading(true)
    try {
      const [s, u, o, w, b] = await Promise.all([
        fetch('/api/admin/stats').then(r => r.json()),
        fetch('/api/admin/users').then(r => r.json()),
        fetch('/api/admin/deposits').then(r => r.json()),
        fetch('/api/admin/withdrawals').then(r => r.json()),
        fetch('/api/admin/bets').then(r => r.json()),
      ])
      setStats(s)
      setUsers(u.users || [])
      setOrders(o.orders || [])
      setWithdrawals(w.withdrawals || [])
      setBets(b.bets || [])
      setLastRefresh(new Date())
    } catch (err) {
      console.error('Admin fetchAll error', err)
    } finally {
      setLoading(false)
    }
  }, [])

  // Initial load
  useEffect(() => { fetchAll() }, [fetchAll])

  // Auto-refresh every 60 seconds as SSE fallback
  useEffect(() => {
    intervalRef.current = setInterval(fetchAll, 60_000)
    return () => { if (intervalRef.current) clearInterval(intervalRef.current) }
  }, [fetchAll])

  // SSE — real-time push from server
  useEffect(() => {
    const es = new EventSource('/api/admin/stream')

    es.onopen = () => setSseConnected(true)
    es.onerror = () => setSseConnected(false)

    es.onmessage = (e) => {
      try {
        const event = JSON.parse(e.data)
        if (event.type === 'connected') return

        if (event.type === 'deposit') {
          // Track the new orderId for row highlight
          setNewOrderIds(prev => new Set([...prev, event.data.orderId]))
          // Clear highlight after 8s
          setTimeout(() => {
            setNewOrderIds(prev => {
              const next = new Set(prev)
              next.delete(event.data.orderId)
              return next
            })
          }, 8000)
          // Show toast
          showToast(
            `💰 New Deposit: ₹${(event.data.amount || 0).toLocaleString('en-IN')}${event.data.mobile ? ` from ${event.data.mobile}` : ''}`,
            '#166534'
          )
          // Switch to deposits tab
          setTab('deposits')
          // Refresh data
          fetchAll()
        }

        if (event.type === 'withdrawal') {
          showToast(
            `💸 Withdrawal ${event.data.status}: ₹${(event.data.amount || 0).toLocaleString('en-IN')}`,
            event.data.status === 'completed' ? '#166534' : '#991b1b'
          )
          fetchAll()
        }
      } catch {}
    }

    return () => es.close()
  }, [fetchAll])

  const showToast = (msg: string, color: string) => {
    setToast({ msg, color })
    if (toastRef.current) clearTimeout(toastRef.current)
    toastRef.current = setTimeout(() => setToast(null), 6000)
  }

  const handleWithdrawal = async (id: string, action: 'approve' | 'reject') => {
    const utrNumber = action === 'approve' ? (prompt('Enter UTR Number:') || '') : ''
    if (action === 'approve' && !utrNumber) return
    await fetch(`/api/admin/withdrawals/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, utrNumber }),
    })
    fetchAll()
  }

  const handleLogout = async () => {
    await fetch('/api/admin/login', { method: 'DELETE' })
    router.push('/admin-login')
  }

  const TABS: Tab[] = ['users', 'deposits', 'withdrawals', 'bets']
  const tabLabels: Record<Tab, string> = {
    users: '👥 Users', deposits: '💳 Deposits',
    withdrawals: '💸 Withdrawals', bets: '🎮 Bets',
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5', fontFamily: 'system-ui,-apple-system,sans-serif', color: '#111' }}>
      <AnimatePresence>
        {showManualDeposit && (
          <ManualDepositModal
            onClose={() => setShowManualDeposit(false)}
            onSuccess={() => { fetchAll() }}
          />
        )}
      </AnimatePresence>

      {/* Real-time Toast Banner */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ y: -60, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -60, opacity: 0 }}
            style={{
              position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
              padding: '14px 24px',
              background: toast.color,
              color: '#fff',
              fontWeight: 600, fontSize: 14,
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            }}
          >
            <span>🔔 {toast.msg}</span>
            <button
              onClick={() => setToast(null)}
              style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: 18, lineHeight: 1 }}
            >✕</button>
          </motion.div>
        )}
      </AnimatePresence>

      <header style={{
        background: '#fff', borderBottom: '1px solid #ddd', padding: '12px 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        position: 'sticky', top: 0, zIndex: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src="/assets/logo-main.svg" alt="WinPay" style={{ height: 32, objectFit: 'contain' }} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, display: 'flex', alignItems: 'center', gap: 8 }}>
              WinPay Admin
              {/* Live indicator */}
              <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, fontWeight: 600,
                color: sseConnected ? '#166534' : '#92400e',
                background: sseConnected ? '#dcfce7' : '#fef3c7',
                padding: '2px 8px', borderRadius: 20,
              }}>
                <span style={{
                  width: 6, height: 6, borderRadius: '50%',
                  background: sseConnected ? '#22c55e' : '#f59e0b',
                  display: 'inline-block',
                  boxShadow: sseConnected ? '0 0 0 2px rgba(34,197,94,0.3)' : 'none',
                  animation: sseConnected ? 'pulse 2s infinite' : 'none',
                }} />
                {sseConnected ? 'LIVE' : 'Connecting…'}
              </span>
            </div>
            <div style={{ fontSize: 11, color: '#888' }}>
              Last refresh: {lastRefresh.toLocaleTimeString('en-IN')}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => setShowManualDeposit(true)}
            style={{
              padding: '6px 14px', fontSize: 12, fontWeight: 600,
              border: '1px solid #f97316', borderRadius: 8,
              background: '#fff7ed', color: '#f97316', cursor: 'pointer',
            }}
          >
            ➕ Manual Deposit
          </button>
          <button
            onClick={fetchAll}
            style={{ padding: '6px 14px', fontSize: 12, border: '1px solid #ddd', borderRadius: 8, background: '#fff', cursor: 'pointer' }}
          >
            {loading ? '⟳ Loading…' : '↻ Refresh'}
          </button>
          <button
            onClick={handleLogout}
            style={{ padding: '6px 14px', fontSize: 12, border: '1px solid #ffcdd2', borderRadius: 8, background: '#fff5f5', color: '#c62828', cursor: 'pointer' }}
          >
            Logout
          </button>
        </div>
      </header>

      <main style={{ maxWidth: 1400, margin: '0 auto', padding: '24px 20px' }}>

        {/* Stats Cards */}
        {stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 12, marginBottom: 28 }}>
            {[
              { label: 'Total Users', value: stats.totalUsers, icon: '👥' },
              { label: 'Total Deposited', value: fmt(stats.totalDeposited), icon: '💰' },
              { label: 'Total Withdrawn', value: fmt(stats.totalWithdrawn), icon: '💸' },
              { label: 'Pending Withdrawals', value: stats.pendingWithdrawals, icon: '⏳', alert: stats.pendingWithdrawals > 0 },
              { label: 'Total Bets', value: stats.totalBets, icon: '🎮' },
              { label: 'Total Balance', value: fmt(stats.totalBalance), icon: '🏦' },
              { label: 'Total Deposits (DB)', value: orders.filter(o => o.status === 'completed').length, icon: '✅' },
            ].map(card => (
              <div key={card.label} style={{
                background: '#fff',
                border: `1px solid ${(card as any).alert ? '#ffcdd2' : '#eee'}`,
                borderRadius: 12, padding: '16px',
                boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
              }}>
                <div style={{ fontSize: 11, color: '#888', fontWeight: 600, marginBottom: 6 }}>
                  {card.icon} {card.label}
                </div>
                <div style={{ fontSize: 22, fontWeight: 700, color: (card as any).alert ? '#c62828' : '#111' }}>
                  {card.value}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 20, borderBottom: '1px solid #eee' }}>
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: '8px 20px', background: 'none', border: 'none',
              borderBottom: tab === t ? '2px solid #f97316' : '2px solid transparent',
              fontWeight: tab === t ? 700 : 500, fontSize: 13, cursor: 'pointer',
              color: tab === t ? '#f97316' : '#555', transition: 'all 0.15s',
            }}>{tabLabels[t]}</button>
          ))}
        </div>

        {/* Table */}
        {loading && orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60, color: '#888' }}>Loading…</div>
        ) : (
          <div style={{ background: '#fff', border: '1px solid #ddd', borderRadius: 12, overflow: 'auto', color: '#111', maxHeight: 'calc(100vh - 320px)' }}>

            {/* ── USERS ── */}
            {tab === 'users' && (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr>{['Mobile', 'Name', 'Balance', 'Bonus', 'Deposited', 'Withdrawn', 'Games', 'Wins', 'Joined', 'Status'].map(th)}</tr></thead>
                <tbody>
                  {users.length === 0 && <tr><td colSpan={10} style={{ textAlign: 'center', padding: 40, color: '#aaa' }}>No users yet</td></tr>}
                  {users.map(u => (
                    <tr key={String(u.id)} style={{ background: '#fff' }}>
                      <td style={{ padding: '12px', fontSize: 13, fontFamily: 'monospace', borderBottom: '1px solid #ebebeb', fontWeight: 600 }}>{u.mobile}</td>
                      <td style={{ padding: '12px', fontSize: 13, borderBottom: '1px solid #ebebeb', fontWeight: 700 }}>{u.name}</td>
                      {td(fmt(u.balance))}
                      {td(<span style={{ color: '#f97316', fontWeight: 600 }}>{fmt(u.bonusBalance)}</span>)}
                      {td(fmt(u.totalDeposited))}
                      {td(fmt(u.totalWithdrawn))}
                      {td(u.totalGames)}
                      {td(u.totalWins)}
                      {td(fmtDate(u.createdAt))}
                      {td(badge(u.isActive ? 'active' : 'inactive'))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* ── DEPOSITS ── */}
            {tab === 'deposits' && (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr>{['Order ID', 'Mobile', 'Amount', 'Status', 'Source', 'UTR / Trade No', 'Date'].map(th)}</tr></thead>
                <tbody>
                  {orders.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: '#aaa' }}>No deposits yet</td></tr>}
                  {orders.map(o => {
                    const isNew = newOrderIds.has(o.orderId)
                    const baseBg = o.source === 'manual' ? '#fefce8' : '#fff'
                    return (
                      <tr 
                        key={String(o._id || o.orderId)} 
                        style={{ 
                          background: isNew ? '#dcfce7' : baseBg,
                          transition: 'background-color 1s ease-out'
                        }}
                      >
                        {td(o.orderId, true)}
                        {td(o.mobile || '—')}
                        {td(<strong>{fmt(o.amount)}</strong>)}
                        {td(badge(o.status))}
                        {td(<span style={{
                          padding: '2px 8px', borderRadius: 20, fontSize: 10, fontWeight: 700,
                          background: o.source === 'manual' ? '#EEF2FF' : '#F0FDF4',
                          color: o.source === 'manual' ? '#3730A3' : '#166534',
                        }}>{o.source === 'manual' ? '👤 MANUAL' : '🤖 LGPAY'}</span>)}
                        {td(o.lgTradeNo || '—', true)}
                        {td(fmtDate(o.createdAt))}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}

            {/* ── WITHDRAWALS ── */}
            {tab === 'withdrawals' && (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr>{['Mobile', 'Amount', 'Method', 'UPI/Account', 'Status', 'UTR', 'Date', 'Action'].map(th)}</tr></thead>
                <tbody>
                  {withdrawals.length === 0 && <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: '#aaa' }}>No withdrawals yet</td></tr>}
                  {withdrawals.map(w => (
                    <tr key={w._id}>
                      {td(w.mobile)}
                      {td(<strong>{fmt(w.amount)}</strong>)}
                      {td(w.method?.toUpperCase())}
                      {td(w.upiId || w.accountDetails || '—', true)}
                      {td(badge(w.status))}
                      {td(w.utrNumber || '—', true)}
                      {td(fmtDate(w.createdAt))}
                      <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0' }}>
                        {w.status === 'pending' ? (
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button onClick={() => handleWithdrawal(w._id, 'approve')}
                              style={{ padding: '4px 12px', fontSize: 12, cursor: 'pointer', color: '#3B6D11', border: '1px solid #97C459', borderRadius: 6, background: '#f0f9e8', fontWeight: 600 }}>
                              Approve
                            </button>
                            <button onClick={() => handleWithdrawal(w._id, 'reject')}
                              style={{ padding: '4px 12px', fontSize: 12, cursor: 'pointer', color: '#A32D2D', border: '1px solid #F09595', borderRadius: 6, background: '#fff5f5', fontWeight: 600 }}>
                              Reject
                            </button>
                          </div>
                        ) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* ── BETS ── */}
            {tab === 'bets' && (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead><tr>{['User ID', 'Game', 'Bet', 'Multiplier', 'Result', 'Payout', 'Platform Profit', 'Date'].map(th)}</tr></thead>
                <tbody>
                  {bets.length === 0 && <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: '#aaa' }}>No bets yet</td></tr>}
                  {bets.map(b => (
                    <tr key={b._id}>
                      {td(String(b.userId).slice(-8) + '...', true)}
                      {td(<span style={{ textTransform: 'capitalize' }}>{b.game?.replace(/_/g, ' ')}</span>)}
                      {td(fmt(b.betAmount))}
                      {td(b.multiplier + 'x')}
                      {td(badge(b.won ? 'win' : 'loss'))}
                      {td(fmt(b.payout))}
                      <td style={{ padding: '12px', fontSize: 13, borderBottom: '1px solid #f0f0f0', fontWeight: 600, color: b.profit >= 0 ? '#3B6D11' : '#A32D2D' }}>
                        {b.profit >= 0 ? '+' : ''}{fmt(b.profit)}
                      </td>
                      {td(fmtDate(b.createdAt))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Footer count */}
        <div style={{ marginTop: 12, fontSize: 12, color: '#999', textAlign: 'right' }}>
          {tab === 'users' && `${users.length} users`}
          {tab === 'deposits' && `${orders.length} deposits (${orders.filter(o => o.source === 'manual').length} manual)`}
          {tab === 'withdrawals' && `${withdrawals.length} withdrawals`}
          {tab === 'bets' && `${bets.length} bets`}
        </div>
      </main>
    </div>
  )
}
