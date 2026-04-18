'use client'
import { useState, useEffect, useCallback } from 'react'
import Menubar from '@/components/menubar'
import Login from '@/components/login'
import useWindowSize from '@/hooks/responsive'
import { Search, CreditCard, Clock, TrendingUp } from 'lucide-react'

const STATUS_STYLE = {
  'Menunggu Pembayaran': { bg: '#F3E8FF', color: '#7C3AED', label: 'Menunggu Konfirmasi' },
  'Konfirmasi':          { bg: '#FEF3C7', color: '#D97706', label: 'Siap Dibayar'        },
  'Berhasil':            { bg: '#D8F3DC', color: '#2D6A4F', label: 'Berhasil'            },
  'Selesai':             { bg: '#F3F4F6', color: '#6B7280', label: 'Selesai'             },
  'Batal':               { bg: '#FEE2E2', color: '#DC2626', label: 'Batal'               },
  'Gagal':               { bg: '#FEE2E2', color: '#DC2626', label: 'Gagal'               },
}

const BISA_BAYAR    = new Set(['Konfirmasi'])
const STATUS_BERHASIL = new Set(['Berhasil', 'Selesai'])

function badgeStyle(status) {
  const s = STATUS_STYLE[status] || { bg: '#F3F4F6', color: '#6B7280' }
  return {
    fontSize: 12, fontWeight: 700,
    padding: '4px 10px',
    borderRadius: 6,
    display: 'inline-block',
    width: 'fit-content',
    whiteSpace: 'nowrap',
    backgroundColor: s.bg,
    color: s.color,
  }
}
function badgeLabel(status) { return (STATUS_STYLE[status] || {}).label ?? status }

function formatRupiah(n) {
  if (!n) return 'Rp 0'
  if (n >= 1_000_000) return 'Rp ' + (n / 1_000_000).toFixed(1).replace('.0', '') + ' Jt'
  if (n >= 1_000) return 'Rp ' + Math.round(n / 1_000) + 'rb'
  return 'Rp ' + n.toLocaleString('id-ID')
}
function formatRupiahFull(n) { return 'Rp ' + (n || 0).toLocaleString('id-ID') }
function formatTanggal(str) {
  if (!str) return '-'
  const d = new Date(str)
  return isNaN(d) ? str : d.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })
}

function TombolBayar({ item, onBayar }) {
  const [proses, setProses] = useState(false)
  async function handleKlik() {
    setProses(true)
    await onBayar(item.id)
    setProses(false)
  }
  return (
    <button onClick={handleKlik} disabled={proses} style={{
      padding: '7px 16px',
      background: proses ? '#52B788' : '#D97706',
      color: 'white', border: 'none', borderRadius: 8,
      fontSize: 12, fontWeight: 700,
      cursor: proses ? 'not-allowed' : 'pointer',
      display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap',
    }}>
      {proses
        ? <><span style={{ width: 10, height: 10, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: 'white', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />Memproses...</>
        : '💳 Bayar Sekarang'}
    </button>
  )
}

export default function PembayaranPage() {
  const { width } = useWindowSize()
  const isMobile  = width < 768
  const isDesktop = width >= 1024

  const [dataPembayaran, setDataPembayaran] = useState([])
  const [isOpen, setIsOpen]       = useState(false)
  const [user, setUser]           = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [search, setSearch]       = useState('')
  const [halaman, setHalaman]     = useState(1)
  const [loading, setLoading]     = useState(true)
  const perHalaman = 10

  useEffect(() => { setIsOpen(isDesktop) }, [isDesktop])
  useEffect(() => { setHalaman(1) }, [search])

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      const tersimpan = localStorage.getItem('caas_user')
      if (!tersimpan) { setLoading(false); return }
      const userData = JSON.parse(tersimpan)
      setUser(userData)

      const res  = await fetch('/api/payment/history', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: userData.email }),
      })
      const data = await res.json()

      setDataPembayaran((Array.isArray(data) ? data : []).map(item => ({
        id:             item._id,
        noTransaksi:    '#CAS-' + (item._id?.slice(-4) || '0000').toUpperCase(),
        dokter:         item.dokter      || '-',
        jumlah:         item.jumlah      || 150_000,
        status:         item.status      || 'Menunggu Pembayaran',
        createdAt:      item.createdAt,
        tanggalBooking: item.tanggal,
      })))
    } catch (err) {
      console.error('Gagal ambil data pembayaran', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const tersimpan = localStorage.getItem('caas_user')
    if (tersimpan) setUser(JSON.parse(tersimpan))
    loadData()
  }, [loadData])

  async function handleBayar(id) {
    try {
      const res    = await fetch('/api/payment/update', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, berhasil: true }),
      })
      const result = await res.json()
      if (result.success || result.bookingStatus) {
        setDataPembayaran(prev => prev.map(b => b.id === id ? { ...b, status: 'Berhasil' } : b))
      } else {
        alert('Gagal memproses pembayaran. Coba lagi.')
      }
    } catch (err) {
      console.error(err)
      alert('Server error.')
    }
  }

  function handleLogin(userData) {
    setUser(userData)
    localStorage.setItem('caas_user', JSON.stringify(userData))
    setShowModal(false)
    loadData()
  }
  function handleLogout() {
    setUser(null)
    localStorage.removeItem('caas_user')
    setDataPembayaran([])
  }

  const filtered     = dataPembayaran.filter(item =>
    (item.noTransaksi || '').toLowerCase().includes(search.toLowerCase()) ||
    (item.dokter      || '').toLowerCase().includes(search.toLowerCase())
  )
  const totalHalaman = Math.ceil(filtered.length / perHalaman)
  const dataHalaman  = filtered.slice((halaman - 1) * perHalaman, halaman * perHalaman)

  const totalDibayar      = dataPembayaran.filter(d => STATUS_BERHASIL.has(d.status)).reduce((a, b) => a + (b.jumlah || 0), 0)
  const totalBerhasil     = dataPembayaran.filter(d => STATUS_BERHASIL.has(d.status)).length
  const totalTransaksi    = dataPembayaran.length
  const persenSukses      = totalTransaksi > 0 ? Math.round((totalBerhasil / totalTransaksi) * 100) : 0
  const transaksiTerakhir = [...dataPembayaran].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0] || null

  const gridCols = isMobile ? '1fr 1fr 1fr' : '1fr 1.2fr 1.2fr 1fr 160px 1.2fr'

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#F4F1EC' }}>
      <Menubar user={user} isOpen={isOpen} setIsOpen={setIsOpen} onLoginClick={() => setShowModal(true)} onLogout={handleLogout} />

      <div style={{ marginLeft: isDesktop && isOpen ? '240px' : '0', transition: 'margin-left 0.25s ease', padding: isMobile ? '24px 16px' : '32px 36px', minHeight: '100vh' }}>

        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: isMobile ? '22px' : '28px', fontWeight: 800, color: '#1a1a1a', margin: 0 }}>
            Riwayat <span style={{ color: '#52B788' }}>Pembayaran</span>
          </h1>
          <p style={{ fontSize: 13, color: '#888', margin: '4px 0 0' }}>Kelola semua transaksi pembayaran anda</p>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3,1fr)', gap: 16, marginBottom: 24 }}>
          {[
            { label: 'Total Dibayar', value: formatRupiah(totalDibayar), sub: '↑ Bulan ini', subColor: '#52B788', icon: <CreditCard size={20} color="#2D6A4F" />, bg: '#E8F5E9' },
            { label: 'Transaksi Berhasil', value: totalBerhasil, sub: `${persenSukses}% sukses`, subColor: '#D97706', icon: <TrendingUp size={20} color="#D97706" />, bg: '#FEF3C7' },
            { label: 'Transaksi Terakhir', value: transaksiTerakhir ? formatRupiah(transaksiTerakhir.jumlah) : '-', sub: transaksiTerakhir ? formatTanggal(transaksiTerakhir.createdAt) : '', subColor: '#888', icon: <Clock size={20} color="#4F46E5" />, bg: '#EEF2FF' },
          ].map((s, i) => (
            <div key={i} style={{ background: 'white', borderRadius: 14, padding: '18px 20px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', display: 'flex', alignItems: 'flex-start', gap: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: 10, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{s.icon}</div>
              <div>
                <p style={{ margin: 0, fontSize: 12, color: '#888', fontWeight: 500 }}>{s.label}</p>
                <h2 style={{ margin: '4px 0 2px', fontSize: 22, fontWeight: 800, color: '#1a1a1a' }}>{s.value}</h2>
                <span style={{ fontSize: 12, color: s.subColor, fontWeight: 600 }}>{s.sub}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Search */}
        <div style={{ background: 'white', borderRadius: 12, padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20, boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
          <Search size={16} color="#aaa" />
          <input type="text" placeholder="Cari transaksi atau nama dokter..." value={search} onChange={e => setSearch(e.target.value)}
            style={{ border: 'none', outline: 'none', fontSize: 14, color: '#333', background: 'transparent', width: '100%' }} />
        </div>

        {/* Tabel */}
        <div style={{ background: 'white', borderRadius: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', overflow: 'hidden' }}>

          {/* Header */}
          <div style={{ display: 'grid', gridTemplateColumns: gridCols, padding: '12px 20px', borderBottom: '1px solid #F0EDE8', background: '#FAFAF9' }}>
            {['ID', 'DOKTER', 'TANGGAL', 'JUMLAH', 'STATUS', 'AKSI'].map((col, i) =>
              (!isMobile || i < 3) && (
                <span key={col} style={{ fontSize: 11, fontWeight: 700, color: '#999', letterSpacing: '0.5px' }}>{col}</span>
              )
            )}
          </div>

          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#aaa' }}>Memuat data...</div>
          ) : !user ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#aaa' }}>
              <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Login untuk melihat riwayat pembayaran</p>
              <button onClick={() => setShowModal(true)} style={{ padding: '8px 20px', background: '#2D6A4F', color: 'white', border: 'none', borderRadius: 10, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>Login</button>
            </div>
          ) : dataHalaman.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#aaa' }}>Tidak ada data transaksi</div>
          ) : (
            dataHalaman.map((item, idx) => (
              <div key={item.id || idx} style={{
                display: 'grid', gridTemplateColumns: gridCols,
                padding: '14px 20px', alignItems: 'center',
                borderBottom: idx < dataHalaman.length - 1 ? '1px solid #F4F1EC' : 'none',
                backgroundColor: BISA_BAYAR.has(item.status) ? '#FFFBF0' : 'white',
              }}>
                <span style={{ fontSize: 12, color: '#555', fontFamily: 'monospace' }}>{item.noTransaksi}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#222' }}>{item.dokter}</span>
                <span style={{ fontSize: 13, color: '#555' }}>{formatTanggal(item.tanggalBooking)}</span>
                {!isMobile && <span style={{ fontSize: 13, fontWeight: 600, color: '#333' }}>{formatRupiahFull(item.jumlah)}</span>}
                {!isMobile && (
                  <div>
                    <span style={badgeStyle(item.status)}>{badgeLabel(item.status)}</span>
                  </div>
                )}
                {!isMobile && (
                  <div>
                    {BISA_BAYAR.has(item.status)
                      ? <TombolBayar item={item} onBayar={handleBayar} />
                      : <span style={{ fontSize: 12, color: '#D1D5DB' }}>—</span>
                    }
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {totalHalaman > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
            <button disabled={halaman === 1} onClick={() => setHalaman(h => h - 1)}
              style={{ padding: '6px 14px', border: '1px solid #ddd', borderRadius: 8, background: halaman === 1 ? '#f5f5f5' : 'white', color: halaman === 1 ? '#aaa' : '#333', cursor: halaman === 1 ? 'default' : 'pointer', fontSize: 13 }}>
              ← Prev
            </button>
            {Array.from({ length: totalHalaman }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setHalaman(p)}
                style={{ padding: '6px 12px', border: '1px solid #ddd', borderRadius: 8, background: halaman === p ? '#2D6A4F' : 'white', color: halaman === p ? 'white' : '#333', cursor: 'pointer', fontSize: 13, fontWeight: halaman === p ? 700 : 400 }}>
                {p}
              </button>
            ))}
            <button disabled={halaman === totalHalaman} onClick={() => setHalaman(h => h + 1)}
              style={{ padding: '6px 14px', border: '1px solid #ddd', borderRadius: 8, background: halaman === totalHalaman ? '#f5f5f5' : 'white', color: halaman === totalHalaman ? '#aaa' : '#333', cursor: halaman === totalHalaman ? 'default' : 'pointer', fontSize: 13 }}>
              Next →
            </button>
          </div>
        )}
      </div>

      {showModal && <Login onClose={() => setShowModal(false)} onLogin={handleLogin} />}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}