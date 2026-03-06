'use client'
import { useState, useEffect } from 'react'
import Menubar from '@/components/menubar'
import Login from '@/components/login'
import useWindowSize from '@/hooks/responsive'
import { Search } from 'lucide-react'

const dataPembayaran = [
  { id: '#CAS-2026-01', dokter: 'Dr. A',   tanggal: '02 Maret 2026', metode: 'Gopay',         jumlah: 155000, status: 'Berhasil' },
  { id: '#CAS-2026-02', dokter: 'Dr. B',  tanggal: '02 Maret 2026', metode: 'Transfer Bank', jumlah: 155000, status: 'Berhasil' },
  { id: '#CAS-2026-03', dokter: 'Dr. C',  tanggal: '03 Maret 2026', metode: 'Gopay',         jumlah: 155000, status: 'Berhasil' },
  { id: '#CAS-2026-04', dokter: 'Dr. D',   tanggal: '05 Maret 2026', metode: 'Kartu Kredit',  jumlah: 155000, status: 'Berhasil' },
  { id: '#CAS-2026-05', dokter: 'Dr. E',   tanggal: '07 Maret 2026', metode: 'OVO',           jumlah: 155000, status: 'Berhasil' },
  { id: '#CAS-2026-06', dokter: 'Dr. F',  tanggal: '09 Maret 2026', metode: 'Gopay',         jumlah: 155000, status: 'Berhasil' },
  { id: '#CAS-2026-07', dokter: 'Dr. G',   tanggal: '10 Maret 2026', metode: 'Transfer Bank', jumlah: 155000, status: 'Pending' },
  { id: '#CAS-2026-08', dokter: 'Dr. H',   tanggal: '12 Maret 2026', metode: 'Kartu Kredit',  jumlah: 155000, status: 'Berhasil' },
  { id: '#CAS-2026-09', dokter: 'Dr. I',   tanggal: '14 Maret 2026', metode: 'Gopay',         jumlah: 155000, status: 'Gagal' },
  { id: '#CAS-2026-10', dokter: 'Dr. J', tanggal: '15 Maret 2026', metode: 'OVO',           jumlah: 155000, status: 'Berhasil' },
]

const STATUS_STYLE = {
  'Berhasil': { bg: '#D8F3DC', color: '#2D6A4F' },
  'Pending':  { bg: '#FEF3C7', color: '#D97706' },
  'Gagal':    { bg: '#FEE2E2', color: '#DC2626' },
}

const METODE_ICON = {
  'Gopay':         '📱',
  'OVO':           '📱',
  'Transfer Bank': '🏦',
  'Kartu Kredit':  '💳',
}

function formatRupiah(n) {
  return 'Rp ' + n.toLocaleString('id-ID')
}

export default function PembayaranPage() {
  const { width } = useWindowSize()
  const isMobile  = width < 768
  const isDesktop = width >= 1024

  const [isOpen, setIsOpen]             = useState(false)
  const [user, setUser]                 = useState(null)
  const [showModal, setShowModal]       = useState(false)
  const [search, setSearch]             = useState('')
  const [filterStatus, setFilterStatus] = useState('Semua')
  const [halaman, setHalaman]           = useState(1)
  const perHalaman = 10

  useEffect(() => { setIsOpen(isDesktop) }, [isDesktop])
  useEffect(() => { setHalaman(1) }, [search, filterStatus])

  useEffect(() => {
    const tersimpan = localStorage.getItem('caas_user')
    if (tersimpan) setUser(JSON.parse(tersimpan))
  }, [])

  function handleLogin(userData) {
    // console.log('[pay] Login:', userData)
    setUser(userData)
    localStorage.setItem('caas_user', JSON.stringify(userData))
    setShowModal(false)
  }

  function handleLogout() {
    setUser(null)
    localStorage.removeItem('caas_user')
  }

  const filtered = dataPembayaran.filter(item => {
    const cocokSearch =
      item.id.toLowerCase().includes(search.toLowerCase()) ||
      item.dokter.toLowerCase().includes(search.toLowerCase()) ||
      item.metode.toLowerCase().includes(search.toLowerCase())
    const cocokStatus = filterStatus === 'Semua' || item.status === filterStatus
    return cocokSearch && cocokStatus
  })

  const totalHalaman      = Math.ceil(filtered.length / perHalaman)
  const dataHalaman       = filtered.slice((halaman - 1) * perHalaman, halaman * perHalaman)
  const totalDibayar      = dataPembayaran.filter(d => d.status === 'Berhasil').reduce((a, b) => a + b.jumlah, 0)
  const totalBerhasil     = dataPembayaran.filter(d => d.status === 'Berhasil').length
  const transaksiTerakhir = dataPembayaran[dataPembayaran.length - 1]

  return (
    <div style={{ minHeight: '100vh' }}>
      <Menubar
        user={user} isOpen={isOpen} setIsOpen={setIsOpen}
        onLoginClick={() => setShowModal(true)}
        onLogout={handleLogout}
      />

      <div style={{
        marginLeft: isDesktop && isOpen ? '240px' : '0',
        transition: 'margin-left 0.25s ease',
        padding: isMobile ? '24px 16px' : '32px',
        backgroundColor: '#F4F1EC', minHeight: '100vh',
      }}>

        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: isMobile ? '20px' : '26px', fontWeight: '800', margin: 0 }}>
            <span style={{ color: '#111827' }}>Riwayat </span>
            <span style={{ color: '#52B788' }}>Pembayaran</span>
          </h1>
          <p style={{ fontSize: '13px', color: '#6B7280', marginTop: '4px' }}>
            Kelola semua transaksi pembayaran anda
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
          gap: '14px', marginBottom: '24px',
        }}>
          <div style={{ backgroundColor: 'white', borderRadius: '14px', padding: '16px 20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: '#D8F3DC', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>💳</div>
              <div>
                <p style={{ fontSize: '18px', fontWeight: '800', color: '#111827', margin: 0 }}>
                  {formatRupiah(totalDibayar / 1000000).replace('Rp ', 'Rp ')} Jt
                </p>
                <p style={{ fontSize: '12px', color: '#9CA3AF', margin: '2px 0 0' }}>Total Dibayar</p>
              </div>
            </div>
            <p style={{ fontSize: '12px', color: '#2D6A4F', fontWeight: '600', margin: '10px 0 0' }}>↑ Bulan ini</p>
          </div>

          <div style={{ backgroundColor: 'white', borderRadius: '14px', padding: '16px 20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>✅</div>
              <div>
                <p style={{ fontSize: '18px', fontWeight: '800', color: '#111827', margin: 0 }}>{totalBerhasil}</p>
                <p style={{ fontSize: '12px', color: '#9CA3AF', margin: '2px 0 0' }}>Transaksi Berhasil</p>
              </div>
            </div>
            <p style={{ fontSize: '12px', color: '#D97706', fontWeight: '600', margin: '10px 0 0' }}>
              {Math.round(totalBerhasil / dataPembayaran.length * 100)}% sukses
            </p>
          </div>

          <div style={{ backgroundColor: 'white', borderRadius: '14px', padding: '16px 20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>🧾</div>
              <div>
                <p style={{ fontSize: '18px', fontWeight: '800', color: '#111827', margin: 0 }}>
                  {formatRupiah(transaksiTerakhir.jumlah / 1000)}rb
                </p>
                <p style={{ fontSize: '12px', color: '#9CA3AF', margin: '2px 0 0' }}>Transaksi Terakhir</p>
              </div>
            </div>
            <p style={{ fontSize: '12px', color: '#6366F1', fontWeight: '600', margin: '10px 0 0' }}>
              {transaksiTerakhir.tanggal}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '16px', flexDirection: isMobile ? 'column' : 'row' }}>
          <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={15} color="#9CA3AF" style={{ position: 'absolute', left: '14px' }} />
            <input
              type="text" placeholder="Cari riwayat transaksi...."
              value={search} onChange={e => setSearch(e.target.value)}
              style={{
                width: '100%', padding: '11px 14px 11px 40px',
                border: '1.5px solid #E5E7EB', borderRadius: '12px',
                backgroundColor: 'white', fontSize: '13px',
                outline: 'none', boxSizing: 'border-box',
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            {['Semua', 'Berhasil', 'Pending', 'Gagal'].map(s => (
              <button key={s} onClick={() => setFilterStatus(s)} style={{
                padding: '10px 14px', border: '1.5px solid',
                borderColor: filterStatus === s ? '#2D6A4F' : '#E5E7EB',
                borderRadius: '10px', fontSize: '12px', fontWeight: '600',
                backgroundColor: filterStatus === s ? '#2D6A4F' : 'white',
                color: filterStatus === s ? 'white' : '#6B7280',
                cursor: 'pointer', whiteSpace: 'nowrap',
              }}>
                {s}
              </button>
            ))}
          </div>
        </div>

        <div style={{ backgroundColor: 'white', borderRadius: '16px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
          {!isMobile && (
            <div style={{
              display: 'grid', gridTemplateColumns: '1.2fr 1fr 1.2fr 1fr 1fr 0.8fr',
              padding: '12px 24px', backgroundColor: '#F9FAFB',
              borderBottom: '1px solid #F3F4F6',
            }}>
              {['ID', 'DOKTER', 'TANGGAL', 'METODE', 'JUMLAH', 'STATUS'].map(col => (
                <span key={col} style={{ fontSize: '11px', fontWeight: '700', color: '#9CA3AF', letterSpacing: '0.06em' }}>
                  {col}
                </span>
              ))}
            </div>
          )}

          {dataHalaman.length === 0 ? (
            <div style={{ padding: '48px', textAlign: 'center' }}>
              <p style={{ fontSize: '15px', fontWeight: '600', color: '#9CA3AF' }}>Tidak ada transaksi ditemukan</p>
            </div>
          ) : (
            dataHalaman.map((item, idx) => (
              <div key={item.id} style={{
                display: isMobile ? 'flex' : 'grid',
                gridTemplateColumns: isMobile ? undefined : '1.2fr 1fr 1.2fr 1fr 1fr 0.8fr',
                flexDirection: isMobile ? 'column' : undefined,
                padding: isMobile ? '16px' : '13px 24px',
                borderBottom: idx < dataHalaman.length - 1 ? '1px solid #F3F4F6' : 'none',
                alignItems: 'center', gap: isMobile ? '6px' : '0',
              }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#F9FAFB'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <p style={{ fontSize: '12px', fontWeight: '700', color: '#6B7280', margin: 0, fontFamily: 'monospace' }}>{item.id}</p>
                <p style={{ fontSize: '13px', fontWeight: '600', color: '#111827', margin: 0 }}>{item.dokter}</p>
                <p style={{ fontSize: '13px', color: '#6B7280', margin: 0 }}>{item.tanggal}</p>
                <p style={{ fontSize: '13px', color: '#374151', margin: 0 }}>{METODE_ICON[item.metode]} {item.metode}</p>
                <p style={{ fontSize: '13px', fontWeight: '700', color: '#111827', margin: 0 }}>{formatRupiah(item.jumlah)}</p>
                <span style={{
                  fontSize: '12px', fontWeight: '700', padding: '4px 12px', borderRadius: '100px',
                  backgroundColor: STATUS_STYLE[item.status]?.bg,
                  color: STATUS_STYLE[item.status]?.color,
                  display: 'inline-block', width: 'fit-content',
                }}>{item.status}</span>
              </div>
            ))
          )}

          {totalHalaman > 1 && (
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '14px 24px', borderTop: '1px solid #F3F4F6',
            }}>
              <p style={{ fontSize: '12px', color: '#9CA3AF', margin: 0 }}>
                Menampilkan {(halaman - 1) * perHalaman + 1}–{Math.min(halaman * perHalaman, filtered.length)} dari {filtered.length} transaksi
              </p>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button onClick={() => setHalaman(h => Math.max(1, h - 1))} disabled={halaman === 1}
                  style={{ padding: '6px 12px', border: '1.5px solid #E5E7EB', borderRadius: '8px', fontSize: '13px', backgroundColor: 'white', color: halaman === 1 ? '#D1D5DB' : '#374151', cursor: halaman === 1 ? 'not-allowed' : 'pointer' }}>‹</button>
                {Array.from({ length: totalHalaman }).map((_, i) => (
                  <button key={i} onClick={() => setHalaman(i + 1)}
                    style={{ padding: '6px 12px', border: '1.5px solid', borderColor: halaman === i + 1 ? '#2D6A4F' : '#E5E7EB', borderRadius: '8px', fontSize: '13px', fontWeight: '600', backgroundColor: halaman === i + 1 ? '#2D6A4F' : 'white', color: halaman === i + 1 ? 'white' : '#374151', cursor: 'pointer' }}>
                    {i + 1}
                  </button>
                ))}
                <button onClick={() => setHalaman(h => Math.min(totalHalaman, h + 1))} disabled={halaman === totalHalaman}
                  style={{ padding: '6px 12px', border: '1.5px solid #E5E7EB', borderRadius: '8px', fontSize: '13px', backgroundColor: 'white', color: halaman === totalHalaman ? '#D1D5DB' : '#374151', cursor: halaman === totalHalaman ? 'not-allowed' : 'pointer' }}>›</button>
              </div>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <Login onClose={() => setShowModal(false)} onLogin={handleLogin} />
      )}
    </div>
  )
}