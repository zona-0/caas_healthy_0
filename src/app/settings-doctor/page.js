'use client'
import { useState, useEffect, useCallback } from 'react'
import Menubar from '@/components/menubar'
import useWindowSize from '@/hooks/responsive'

const HARI_LIST = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']

const SPESIALISASI_LIST = [
  'Umum', 'Kardiologi', 'Neurologi', 'Ortopedi', 'Dermatologi',
  'Pediatri', 'Ginekologi', 'Psikiatri', 'Onkologi', 'Radiologi',
  'Anestesiologi', 'Urologi', 'Oftalmologi', 'THT', 'Paru',
]

function generateJamOptions() {
  const jams = []
  for (let h = 7; h <= 20; h++) {
    jams.push(`${h.toString().padStart(2, '0')}:00`)
    if (h < 20) jams.push(`${h.toString().padStart(2, '0')}:30`)
  }
  return jams
}
const JAM_OPTIONS = generateJamOptions()

function Toast({ message, type, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000)
    return () => clearTimeout(t)
  }, [onClose])

  const colors = {
    success: { bg: '#D1FAE5', border: '#6EE7B7', color: '#065F46', icon: '✓' },
    error:   { bg: '#FEE2E2', border: '#FCA5A5', color: '#991B1B', icon: '✕' },
  }
  const c = colors[type] || colors.success

  return (
    <div style={{
      position: 'fixed', bottom: 24, right: 24, zIndex: 999,
      padding: '14px 20px', borderRadius: 14,
      backgroundColor: c.bg, border: `1.5px solid ${c.border}`,
      color: c.color, fontSize: 14, fontWeight: 600,
      display: 'flex', alignItems: 'center', gap: 10,
      boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
      animation: 'slideUp 0.3s ease',
    }}>
      <span style={{
        width: 22, height: 22, borderRadius: '50%',
        backgroundColor: c.color, color: 'white',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 12, fontWeight: 700, flexShrink: 0,
      }}>{c.icon}</span>
      {message}
    </div>
  )
}

const STATUS_STYLE = {
  'Menunggu Pembayaran': { bg: '#F3E8FF', color: '#7C3AED', label: 'Menunggu' },
  'Konfirmasi':          { bg: '#DBEAFE', color: '#2563EB', label: 'Dikonfirmasi' },
  'Berhasil':            { bg: '#D8F3DC', color: '#2D6A4F', label: 'Berhasil' },
  'Batal':               { bg: '#FEE2E2', color: '#DC2626', label: 'Batal' },
  'Selesai':             { bg: '#F3F4F6', color: '#6B7280', label: 'Selesai' },
  'Gagal':               { bg: '#FEE2E2', color: '#DC2626', label: 'Gagal' },
}

function Badge({ status }) {
  const s = STATUS_STYLE[status] || { bg: '#F3F4F6', color: '#6B7280', label: status }
  return (
    <span style={{
      fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 99,
      backgroundColor: s.bg, color: s.color, whiteSpace: 'nowrap',
    }}>{s.label}</span>
  )
}

function TabKonfirmasi({ user, setToast }) {
  const [bookings, setBookings]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [prosesId, setProsesId]   = useState(null)
  const [filter, setFilter]       = useState('Menunggu Pembayaran')
  const [dropdownId, setDropdownId] = useState(null) 

  const fetchBookings = useCallback(async () => {
    if (!user?.email) return
    try {
      setLoading(true)
      const [resByEmail, resByNama] = await Promise.all([
        fetch(`/api/bookings?dokterId=${encodeURIComponent(user.email)}`),
        fetch(`/api/bookings?dokterId=${encodeURIComponent(user.name || '')}`),
      ])
      const [dataEmail, dataNama] = await Promise.all([
        resByEmail.json(),
        resByNama.json(),
      ])

      const all = [...(Array.isArray(dataEmail) ? dataEmail : []), ...(Array.isArray(dataNama) ? dataNama : [])]
      const unique = Array.from(new Map(all.map(b => [b._id, b])).values())
      setBookings(unique)
    } catch (err) {
      console.error('Gagal fetch bookings:', err)
    } finally {
      setLoading(false)
    }
  }, [user?.email, user?.name])

  useEffect(() => { fetchBookings() }, [fetchBookings])

  useEffect(() => {
    if (!dropdownId) return
    function handleClickOutside() { setDropdownId(null) }
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [dropdownId])

  useEffect(() => {
    if (bookings.length === 0) return

    const timers = []
    bookings.forEach(b => {
      if (b.status !== 'Konfirmasi') return

      const updatedAt = b.updatedAt ? new Date(b.updatedAt) : null
      if (!updatedAt) return

      const elapsed = Date.now() - updatedAt.getTime()
      const remaining = 60_000 - elapsed

      if (remaining <= 0) {
        handleAutoGagal(b._id?.toString() || b._id)
      } else {
        const t = setTimeout(() => {
          handleAutoGagal(b._id?.toString() || b._id)
        }, remaining)
        timers.push(t)
      }
    })

    return () => timers.forEach(clearTimeout)
  }, [bookings])

  async function handleAutoGagal(bookingId) {
    try {
      const res = await fetch('/api/bookings/confirm', {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ bookingId, action: 'gagal' }),
      })
      const result = await res.json()
      if (result.success) {
        setBookings(prev =>
          prev.map(b =>
            (b._id === bookingId || b._id?.toString() === bookingId)
              ? { ...b, status: 'Gagal' }
              : b
          )
        )
      }
    } catch (err) {
      console.error('Auto-gagal error:', err)
    }
  }

  async function handleAksi(bookingId, action) {
    setProsesId(bookingId)
    try {
      const res    = await fetch('/api/bookings/confirm', {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ bookingId, action }),
      })
      const result = await res.json()

      if (result.success) {
        setBookings(prev =>
          prev.map(b =>
            (b._id === bookingId || b._id?.toString() === bookingId)
              ? { ...b, status: result.status, updatedAt: new Date().toISOString() }
              : b
          )
        )
        const toastMap = {
          konfirmasi: { message: 'Booking dikonfirmasi! Pasien punya 1 menit untuk bayar.', type: 'success' },
          tolak:      { message: 'Booking ditolak.', type: 'error' },
          berhasil:   { message: 'Status diubah ke Berhasil.', type: 'success' },
          gagal:      { message: 'Status diubah ke Gagal.', type: 'error' },
        }
        setToast(toastMap[action] || { message: 'Status diperbarui.', type: 'success' })
        setDropdownId(null)
      } else {
        setToast({ message: result.error || 'Gagal memproses', type: 'error' })
      }
    } catch (err) {
      console.error(err)
      setToast({ message: 'Server error', type: 'error' })
    } finally {
      setProsesId(null)
    }
  }

  const TAB_FILTERS = [
    { key: 'Menunggu Pembayaran', label: 'Menunggu', color: '#7C3AED' },
    { key: 'Konfirmasi',          label: 'Dikonfirmasi', color: '#2563EB' },
    { key: 'Berhasil',            label: 'Berhasil', color: '#2D6A4F' },
    { key: 'Semua',               label: 'Semua', color: '#6B7280' },
  ]

  const filtered = filter === 'Semua'
    ? bookings
    : bookings.filter(b => b.status === filter)

  const countMenunggu = bookings.filter(b => b.status === 'Menunggu Pembayaran').length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {TAB_FILTERS.map(f => {
          const aktif = filter === f.key
          const count = f.key === 'Semua' ? bookings.length : bookings.filter(b => b.status === f.key).length
          return (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              style={{
                padding: '8px 16px', borderRadius: 10, fontSize: 12, fontWeight: 700,
                border: `1.5px solid ${aktif ? f.color : '#E5E7EB'}`,
                backgroundColor: aktif ? f.color : 'white',
                color: aktif ? 'white' : '#6B7280',
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
              }}
            >
              {f.label}
              {count > 0 && (
                <span style={{
                  fontSize: 10, fontWeight: 700, padding: '1px 6px', borderRadius: 99,
                  backgroundColor: aktif ? 'rgba(255,255,255,0.25)' : '#F3F4F6',
                  color: aktif ? 'white' : '#6B7280',
                }}>{count}</span>
              )}
            </button>
          )
        })}
      </div>

      {countMenunggu > 0 && filter === 'Menunggu Pembayaran' && (
        <div style={{
          padding: '12px 16px', backgroundColor: '#FFF7ED',
          border: '1.5px solid #FED7AA', borderRadius: 12,
          fontSize: 13, color: '#9A3412', fontWeight: 600,
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <span>🔔</span>
          Ada {countMenunggu} booking menunggu konfirmasi Anda
        </div>
      )}

      {filter === 'Konfirmasi' && bookings.filter(b => b.status === 'Konfirmasi').length > 0 && (
        <div style={{
          padding: '12px 16px', backgroundColor: '#EFF6FF',
          border: '1.5px solid #BFDBFE', borderRadius: 12,
          fontSize: 13, color: '#1E40AF', fontWeight: 600,
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <span>⏱️</span>
          Pasien punya <strong>1 menit</strong> untuk melakukan pembayaran setelah dikonfirmasi. Jika tidak, status otomatis jadi Gagal.
        </div>
      )}

      <div style={{ backgroundColor: 'white', borderRadius: 16, boxShadow: '0 1px 6px rgba(0,0,0,0.06)', overflow: 'hidden' }}>

        <div style={{
          display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr 1.2fr',
          padding: '12px 20px', borderBottom: '1px solid #F3F4F6',
          backgroundColor: '#FAFAF9',
        }}>
          {['PASIEN', 'TANGGAL', 'JAM', 'STATUS', 'AKSI'].map(col => (
            <span key={col} style={{ fontSize: 11, fontWeight: 700, color: '#9CA3AF', letterSpacing: '0.5px' }}>{col}</span>
          ))}
        </div>

        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#9CA3AF', fontSize: 14 }}>
            Memuat data booking...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: '40px', textAlign: 'center', color: '#9CA3AF', fontSize: 14 }}>
            Tidak ada booking {filter === 'Semua' ? '' : `dengan status "${STATUS_STYLE[filter]?.label ?? filter}"`}
          </div>
        ) : (
          filtered.map((item, idx) => {
            const sedangProses = prosesId === item._id?.toString() || prosesId === item._id
            const bisaAksi     = item.status === 'Menunggu Pembayaran'

            return (
              <div key={item._id?.toString() || idx} style={{
                display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr 1.2fr',
                padding: '14px 20px', alignItems: 'center',
                borderBottom: idx < filtered.length - 1 ? '1px solid #F9FAFB' : 'none',
                backgroundColor: bisaAksi ? '#FFFBF5' : 'white',
                transition: 'background 0.15s',
              }}>

                <div>
                  <p style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: 0 }}>
                    {item.nama || item.userId || '-'}
                  </p>
                  <p style={{ fontSize: 11, color: '#9CA3AF', margin: '2px 0 0' }}>
                    {item.keluhan?.slice(0, 40)}{item.keluhan?.length > 40 ? '...' : ''}
                  </p>
                </div>

                <span style={{ fontSize: 13, color: '#374151' }}>{item.tanggal || '-'}</span>
                <span style={{ fontSize: 13, color: '#374151' }}>{item.jam || '-'}</span>
                <Badge status={item.status} />

                <div style={{ display: 'flex', gap: 6, position: 'relative' }}>
                  {bisaAksi ? (
                    /* ── Menunggu Pembayaran: tombol Konfirmasi & Tolak ── */
                    <>
                      <button
                        onClick={() => handleAksi(item._id?.toString() || item._id, 'konfirmasi')}
                        disabled={sedangProses}
                        style={{
                          padding: '7px 12px', fontSize: 12, fontWeight: 700,
                          backgroundColor: sedangProses ? '#9CA3AF' : '#2D6A4F',
                          color: 'white', border: 'none', borderRadius: 8,
                          cursor: sedangProses ? 'not-allowed' : 'pointer',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {sedangProses ? '...' : '✓ Konfirmasi'}
                      </button>
                      <button
                        onClick={() => handleAksi(item._id?.toString() || item._id, 'tolak')}
                        disabled={sedangProses}
                        style={{
                          padding: '7px 12px', fontSize: 12, fontWeight: 700,
                          backgroundColor: 'white',
                          color: '#DC2626', border: '1.5px solid #FECACA',
                          borderRadius: 8, cursor: sedangProses ? 'not-allowed' : 'pointer',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        ✕ Tolak
                      </button>
                    </>
                  ) : item.status === 'Batal' ? (
                    /* ── Batal: tidak bisa diubah ── */
                    <span style={{ fontSize: 12, color: '#D1D5DB' }}>—</span>
                  ) : (
                    /* ── Status lain (Konfirmasi/Berhasil/Gagal/Selesai): dropdown set status ── */
                    <div style={{ position: 'relative' }}>
                      <button
                        onClick={(e) => { e.stopPropagation(); setDropdownId(prev => prev === (item._id?.toString() || item._id) ? null : (item._id?.toString() || item._id)) }}
                        disabled={sedangProses}
                        style={{
                          padding: '7px 12px', fontSize: 12, fontWeight: 700,
                          backgroundColor: 'white',
                          color: '#374151', border: '1.5px solid #E5E7EB',
                          borderRadius: 8, cursor: 'pointer',
                          display: 'flex', alignItems: 'center', gap: 5,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {sedangProses ? '...' : '⚙ Ubah Status'}
                        <span style={{ fontSize: 10 }}>▾</span>
                      </button>

                      {dropdownId === (item._id?.toString() || item._id) && (
                        <div style={{
                          position: 'absolute', top: '110%', right: 0, zIndex: 50,
                          backgroundColor: 'white', borderRadius: 10,
                          boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                          border: '1px solid #E5E7EB',
                          minWidth: 160, overflow: 'hidden',
                        }}>
                          <div style={{ padding: '8px 12px', fontSize: 10, fontWeight: 700, color: '#9CA3AF', letterSpacing: '0.5px', borderBottom: '1px solid #F3F4F6', textTransform: 'uppercase' }}>
                            Ubah Status
                          </div>
                          {[
                            { action: 'berhasil', label: '✓ Berhasil', color: '#2D6A4F', bg: '#F0FDF4' },
                            { action: 'gagal',    label: '✕ Gagal',    color: '#DC2626', bg: '#FEF2F2' },
                          ].map(opt => (
                            <button
                              key={opt.action}
                              onClick={() => handleAksi(item._id?.toString() || item._id, opt.action)}
                              style={{
                                width: '100%', textAlign: 'left',
                                padding: '10px 14px', fontSize: 13, fontWeight: 600,
                                color: opt.color, backgroundColor: 'white',
                                border: 'none', cursor: 'pointer',
                                display: 'block',
                                borderBottom: opt.action === 'berhasil' ? '1px solid #F3F4F6' : 'none',
                              }}
                              onMouseEnter={e => e.currentTarget.style.backgroundColor = opt.bg}
                              onMouseLeave={e => e.currentTarget.style.backgroundColor = 'white'}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

function TabJadwal({ user, setToast }) {
  const [loading, setLoading]     = useState(true)
  const [saving, setSaving]       = useState(false)
  const [spesialisasi, setSpesialisasi] = useState('')
  const [hariPraktik, setHariPraktik]   = useState([])
  const [jamPraktik, setJamPraktik]     = useState([])

  useEffect(() => {
    if (!user?.email) return
    async function fetchJadwal() {
      try {
        setLoading(true)
        const res  = await fetch(`/api/doctors/schedule?email=${encodeURIComponent(user.email)}`)
        const data = await res.json()
        if (res.ok) {
          setSpesialisasi(data.spesialisasi || '')
          setHariPraktik(data.hariPraktik  || [])
          setJamPraktik(data.jamPraktik    || [])
        }
      } catch (err) {
        console.error('Gagal fetch jadwal:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchJadwal()
  }, [user?.email])

  function toggleHari(hari) {
    setHariPraktik(prev => prev.includes(hari) ? prev.filter(h => h !== hari) : [...prev, hari])
  }

  function toggleJam(jam) {
    setJamPraktik(prev => prev.includes(jam) ? prev.filter(j => j !== jam) : [...prev, jam].sort())
  }

  async function handleSave() {
    if (!user?.email) return
    try {
      setSaving(true)
      const res  = await fetch('/api/doctors/schedule', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email, spesialisasi, hariPraktik, jamPraktik }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        localStorage.setItem('caas_user', JSON.stringify({ ...user, spesialisasi, hariPraktik, jamPraktik }))
        setToast({ message: 'Jadwal berhasil disimpan!', type: 'success' })
      } else {
        setToast({ message: data.error || 'Gagal menyimpan', type: 'error' })
      }
    } catch (err) {
      setToast({ message: 'Server error', type: 'error' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 0' }}>
        <div style={{ width: 40, height: 40, border: '3px solid #D1FAE5', borderTopColor: '#2D6A4F', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 16px' }} />
        <p style={{ fontSize: 14, color: '#9CA3AF' }}>Memuat data jadwal...</p>
      </div>
    )
  }

  return (
    <div style={{ maxWidth: 680 }}>

      <div style={{ marginBottom: 28 }}>
        <p style={{ fontSize: 13, color: '#555', marginBottom: 6, fontWeight: 600 }}>Spesialisasi dokter</p>
        <select
          value={spesialisasi}
          onChange={e => setSpesialisasi(e.target.value)}
          style={{
            width: '95%',
            padding: '10px 14px',
            border: '1px solid #ccc',
            borderRadius: 8,
            fontSize: 14,
            color: '#444',
            outline: 'none',
            backgroundColor: 'white',
          }}
        >
          <option value="">-- Pilih --</option>
          {SPESIALISASI_LIST.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div style={{ marginBottom: 30 }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: '#555', marginBottom: 10 }}>Hari Praktik</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {HARI_LIST.map(hari => {
            const aktif = hariPraktik.includes(hari)
            return (
              <button
                key={hari}
                onClick={() => toggleHari(hari)}
                style={{
                  padding: '8px 14px',
                  border: aktif ? '2px solid #2D6A4F' : '1px solid #ddd',
                  borderRadius: 8,
                  fontSize: 13,
                  backgroundColor: aktif ? '#2D6A4F' : '#fafafa',
                  color: aktif ? 'white' : '#555',
                  cursor: 'pointer',
                  marginBottom: 4,
                }}
              >
                {hari}
              </button>
            )
          })}
        </div>
      </div>

      <div style={{ marginBottom: 30 }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: '#555', marginBottom: 4 }}>Jam Praktik</p>
        <p style={{ fontSize: 11, color: '#aaa', marginBottom: 12 }}>Pilih jam yang tersedia</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(68px, 1fr))', gap: 5 }}>
          {JAM_OPTIONS.map(jam => {
            const aktif = jamPraktik.includes(jam)
            return (
              <button
                key={jam}
                onClick={() => toggleJam(jam)}
                style={{
                  padding: '8px 2px',
                  border: aktif ? '2px solid #2D6A4F' : '1px solid #e0e0e0',
                  borderRadius: 7,
                  fontSize: 12,
                  fontWeight: aktif ? 700 : 400,
                  backgroundColor: aktif ? '#2D6A4F' : 'white',
                  color: aktif ? 'white' : '#666',
                  cursor: 'pointer',
                }}
              >
                {jam}
              </button>
            )
          })}
        </div>
      </div>

      <button
        onClick={handleSave}
        disabled={saving}
        style={{
          padding: '12px 28px',
          backgroundColor: saving ? '#aaa' : '#2D6A4F',
          color: 'white',
          border: 'none',
          borderRadius: 10,
          fontSize: 14,
          fontWeight: 600,
          cursor: saving ? 'not-allowed' : 'pointer',
        }}
      >
        {saving ? 'Menyimpan...' : 'Simpan Jadwal'}
      </button>
    </div>
  )
}

export default function DokterSettingsPage() {
  const { width } = useWindowSize()
  const isMobile  = width < 768
  const isDesktop = width >= 1024

  const [isOpen, setIsOpen] = useState(false)
  const [user, setUser]     = useState(null)
  const [toast, setToast]   = useState(null)
  const [activeTab, setActiveTab] = useState('booking')

  useEffect(() => {
    const tersimpan = localStorage.getItem('caas_user')
    if (tersimpan) setUser(JSON.parse(tersimpan))
  }, [])

  useEffect(() => { setIsOpen(isDesktop) }, [isDesktop])

  function handleLogout() {
    setUser(null)
    localStorage.removeItem('caas_user')
  }

  if (user && user.role !== 'dokter') {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#F4F1EC', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🚫</div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#111827' }}>Akses Ditolak</h2>
          <p style={{ fontSize: 14, color: '#6B7280' }}>Halaman ini hanya untuk dokter.</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: '#F4F1EC', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🔒</div>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#111827' }}>Silahkan Login</h2>
          <p style={{ fontSize: 14, color: '#6B7280' }}>Anda harus login sebagai dokter.</p>
        </div>
      </div>
    )
  }

  const TABS = [
    { key: 'booking', label: '📋 Konfirmasi Booking', desc: 'Kelola permintaan pasien' },
    { key: 'jadwal',  label: '🗓️ Jadwal Praktik',    desc: 'Atur jam & hari praktik' },
  ]

  return (
    <>
      <style>{`
        @keyframes slideUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div style={{ minHeight: '100vh' }}>
        <Menubar user={user} isOpen={isOpen} setIsOpen={setIsOpen} onLoginClick={() => {}} onLogout={handleLogout} />

        <div style={{
          marginLeft: isDesktop && isOpen ? '240px' : '0',
          transition: 'margin-left 0.25s ease',
          padding: isMobile ? '24px 16px' : '32px',
          backgroundColor: '#F4F1EC', minHeight: '100vh',
        }}>

          <div style={{ marginBottom: 24 }}>
            <h1 style={{ fontSize: isMobile ? 20 : 26, fontWeight: 800, color: '#111827', margin: 0 }}>
              Pengaturan <span style={{ color: '#52B788' }}>Dokter</span>
            </h1>
            <p style={{ fontSize: 13, color: '#6B7280', marginTop: 4 }}>
              Konfirmasi booking pasien dan atur jadwal praktik Anda
            </p>
          </div>

          <div style={{
            display: 'flex', alignItems: 'center', gap: 14,
            padding: '14px 18px', backgroundColor: 'white',
            borderRadius: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
            marginBottom: 20,
          }}>
            <div style={{ width: 44, height: 44, borderRadius: '50%', backgroundColor: '#2D6A4F', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 18, flexShrink: 0 }}>
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p style={{ fontSize: 15, fontWeight: 700, color: '#111827', margin: 0 }}>{user.name}</p>
              <p style={{ fontSize: 12, color: '#9CA3AF', margin: '2px 0 0' }}>{user.email}</p>
            </div>
            <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: 99, backgroundColor: '#D1FAE5', color: '#065F46' }}>Dokter</span>
          </div>

          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            {TABS.map(tab => {
              const aktif = activeTab === tab.key
              return (
                <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
                  padding: '10px 20px', borderRadius: 12, fontSize: 13, fontWeight: 700,
                  border: `2px solid ${aktif ? '#2D6A4F' : '#E5E7EB'}`,
                  backgroundColor: aktif ? '#2D6A4F' : 'white',
                  color: aktif ? 'white' : '#6B7280',
                  cursor: 'pointer', transition: 'all 0.15s',
                  display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2,
                }}>
                  <span>{tab.label}</span>
                  <span style={{ fontSize: 10, fontWeight: 400, opacity: 0.8 }}>{tab.desc}</span>
                </button>
              )
            })}
          </div>

          {activeTab === 'booking'
            ? <TabKonfirmasi user={user} setToast={setToast} />
            : <TabJadwal user={user} setToast={setToast} />
          }

        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </>
  )
}