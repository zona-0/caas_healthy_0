'use client'
import { useState, useEffect } from 'react'
import Menubar from '@/components/menubar'
import Login from '@/components/login'
import useWindowSize from '@/hooks/responsive'
import { Search } from 'lucide-react'

const dataRiwayat = [
  { id: 1,  nama: 'Dr. A',   spesialis: 'Penyakit Dalam', tanggal: '1 Maret 2026', diagnosis: 'GERD Ringan',       status: 'Batal' },
  { id: 2,  nama: 'Dr. B',  spesialis: 'Penyakit Dalam', tanggal: '1 Maret 2026', diagnosis: 'GERD Ringan',       status: 'Selesai' },
  { id: 3,  nama: 'Dr. C', spesialis: 'Penyakit Dalam', tanggal: '1 Maret 2026', diagnosis: 'GERD Ringan',       status: 'Selesai' },
  { id: 4,  nama: 'Dr. D',   spesialis: 'Penyakit Dalam', tanggal: '1 Maret 2026', diagnosis: 'GERD Ringan',       status: 'Selesai' },
  { id: 5,  nama: 'Dr. E',  spesialis: 'Penyakit Dalam', tanggal: '1 Maret 2026', diagnosis: 'Hipertensi Ringan', status: 'Selesai' },
  { id: 6,  nama: 'Dr. F', spesialis: 'Penyakit Dalam', tanggal: '1 Maret 2026', diagnosis: 'Hipertensi Ringan', status: 'Selesai' },
  { id: 7,  nama: 'Dr. G',   spesialis: 'Penyakit Dalam', tanggal: '1 Maret 2026', diagnosis: 'Maag Akut',         status: 'Selesai' },
  { id: 8,  nama: 'Dr. H',  spesialis: 'Penyakit Dalam', tanggal: '1 Maret 2026', diagnosis: 'Maag Akut',         status: 'Selesai' },
  { id: 9,  nama: 'Dr. I', spesialis: 'Penyakit Dalam', tanggal: '1 Maret 2026', diagnosis: 'GERD Ringan',       status: 'Selesai' },
  { id: 10, nama: 'Dr. J',   spesialis: 'Penyakit Dalam', tanggal: '1 Maret 2026', diagnosis: 'GERD Ringan',       status: 'Selesai' },
  { id: 11, nama: 'Dr. K',  spesialis: 'Penyakit Dalam', tanggal: '1 Maret 2026', diagnosis: 'Anemia Ringan',     status: 'Proses'  },
  { id: 12, nama: 'Dr. L', spesialis: 'Penyakit Dalam', tanggal: '1 Maret 2026', diagnosis: 'Anemia Ringan',     status: 'Proses'  },
]

const STATUS_COLORS = {
  'Selesai': { bg: '#D8F3DC', color: '#2D6A4F' },
  'Proses':  { bg: '#FEF3C7', color: '#D97706' },
  'Batal':   { bg: '#FEE2E2', color: '#DC2626' },
}

export default function RiwayatPage() {
  const { width } = useWindowSize()
  const isMobile = width < 768
  const isDesktop = width >= 1024

  const [isOpen, setIsOpen] = useState(false)
  const [user, setUser] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('Semua')

  const [halaman, setHalaman] = useState(1)
  const perHalaman = 10

  useEffect(() => {
    if (isDesktop) setIsOpen(true)
    else setIsOpen(false)
  }, [isDesktop])

  useEffect(() => {
    setHalaman(1)
  }, [search, filterStatus])

  const filtered = dataRiwayat.filter(r => {
    const cocokSearch =
      r.nama.toLowerCase().includes(search.toLowerCase()) ||
      r.diagnosis.toLowerCase().includes(search.toLowerCase()) ||
      r.spesialis.toLowerCase().includes(search.toLowerCase())
    const cocokStatus = filterStatus === 'Semua' || r.status === filterStatus
    return cocokSearch && cocokStatus
  })

  const totalHalaman = Math.ceil(filtered.length / perHalaman)
  const dataHalaman = filtered.slice((halaman - 1) * perHalaman, halaman * perHalaman)

  return (
    <div style={{ minHeight: '100vh' }}>
      <Menubar
        user={user} isOpen={isOpen} setIsOpen={setIsOpen}
        onLoginClick={() => setShowModal(true)}
        onLogout={() => setUser(null)}
      />

      <div style={{
        marginLeft: isDesktop && isOpen ? '240px' : '0',
        transition: 'margin-left 0.25s ease',
        padding: isMobile ? '24px 16px' : '32px',
        backgroundColor: '#F4F1EC',
        minHeight: '100vh',
      }}>

        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: isMobile ? '20px' : '26px', fontWeight: '800', margin: 0 }}>
            <span style={{ color: '#111827' }}>Riwayat </span>
            <span style={{ color: '#52B788' }}>Konsultasi</span>
          </h1>
          <p style={{ fontSize: '13px', color: '#6B7280', marginTop: '4px' }}>
            Rekam medis dan riwayat konsultasi
          </p>
        </div>

        <div style={{
          display: 'flex', gap: '10px', marginBottom: '20px',
          flexDirection: isMobile ? 'column' : 'row',
        }}>
          <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center' }}>
            <Search size={15} color="#9CA3AF" style={{ position: 'absolute', left: '14px' }} />
            <input
              type="text"
              placeholder="Cari riwayat...."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: '100%', padding: '11px 14px 11px 40px',
                border: '1.5px solid #E5E7EB', borderRadius: '12px',
                backgroundColor: 'white', fontSize: '13px',
                outline: 'none', boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: '6px' }}>
            {['Semua', 'Selesai', 'Proses', 'Batal'].map(s => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                style={{
                  padding: '10px 16px',
                  border: '1.5px solid',
                  borderColor: filterStatus === s ? '#2D6A4F' : '#E5E7EB',
                  borderRadius: '10px', fontSize: '12px', fontWeight: '600',
                  backgroundColor: filterStatus === s ? '#2D6A4F' : 'white',
                  color: filterStatus === s ? 'white' : '#6B7280',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}>
                {s}
              </button>
            ))}
          </div>
        </div>

        <div style={{
          backgroundColor: 'white', borderRadius: '16px',
          boxShadow: '0 1px 4px rgba(0,0,0,0.05)', overflow: 'hidden',
        }}>
          {!isMobile && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: '2fr 1.2fr 2fr 1fr',
              padding: '12px 24px',
              backgroundColor: '#F9FAFB',
              borderBottom: '1px solid #F3F4F6',
            }}>
              {['DOKTER', 'TANGGAL', 'DIAGNOSIS', 'STATUS'].map(col => (
                <span key={col} style={{
                  fontSize: '11px', fontWeight: '700',
                  color: '#9CA3AF', letterSpacing: '0.06em',
                }}>
                  {col}
                </span>
              ))}
            </div>
          )}

          {dataHalaman.length === 0 ? (
            <div style={{ padding: '48px', textAlign: 'center', color: '#9CA3AF' }}>
              <p style={{ fontSize: '15px', fontWeight: '600' }}>Tidak ada riwayat ditemukan</p>
              <p style={{ fontSize: '13px', marginTop: '4px' }}>Coba kata kunci lain</p>
            </div>
          ) : (
            dataHalaman.map((item, idx) => (
              <div
                key={item.id}
                style={{
                  display: isMobile ? 'flex' : 'grid',
                  gridTemplateColumns: isMobile ? undefined : '2fr 1.2fr 2fr 1fr',
                  flexDirection: isMobile ? 'column' : undefined,
                  padding: isMobile ? '16px' : '14px 24px',
                  borderBottom: idx < dataHalaman.length - 1 ? '1px solid #F3F4F6' : 'none',
                  alignItems: 'center', gap: isMobile ? '8px' : '0',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = '#F9FAFB'}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <div>
                  <p style={{ fontSize: '14px', fontWeight: '700', color: '#111827', margin: 0 }}>
                    {item.nama}
                  </p>
                  <p style={{ fontSize: '12px', color: '#9CA3AF', margin: '2px 0 0' }}>
                    {item.spesialis}
                  </p>
                </div>

                <p style={{ fontSize: '13px', color: '#6B7280', margin: 0 }}>
                  {isMobile && <span style={{ fontWeight: '600', color: '#9CA3AF', fontSize: '11px' }}>📅 </span>}
                  {item.tanggal}
                </p>

                <p style={{ fontSize: '13px', color: '#374151', margin: 0 }}>
                  {isMobile && <span style={{ fontWeight: '600', color: '#9CA3AF', fontSize: '11px' }}>🩺 </span>}
                  {item.diagnosis}
                </p>

                <div style={{ display: 'flex', alignItems: isMobile ? 'flex-start' : 'center' }}>
                  <span style={{
                    fontSize: '12px', fontWeight: '700',
                    padding: '4px 12px', borderRadius: '100px',
                    backgroundColor: STATUS_COLORS[item.status]?.bg || '#F3F4F6',
                    color: STATUS_COLORS[item.status]?.color || '#6B7280',
                  }}>
                    {item.status}
                  </span>
                </div>
              </div>
            ))
          )}

          {totalHalaman > 1 && (
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '14px 24px', borderTop: '1px solid #F3F4F6',
            }}>
              <p style={{ fontSize: '12px', color: '#9CA3AF', margin: 0 }}>
                Menampilkan {(halaman - 1) * perHalaman + 1}–{Math.min(halaman * perHalaman, filtered.length)} dari {filtered.length} data
              </p>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  onClick={() => setHalaman(h => Math.max(1, h - 1))}
                  disabled={halaman === 1}
                  style={{
                    padding: '6px 12px', border: '1.5px solid #E5E7EB',
                    borderRadius: '8px', fontSize: '13px', fontWeight: '600',
                    backgroundColor: 'white', color: halaman === 1 ? '#D1D5DB' : '#374151',
                    cursor: halaman === 1 ? 'not-allowed' : 'pointer',
                  }}>
                  ‹
                </button>
                {Array.from({ length: totalHalaman }).map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setHalaman(i + 1)}
                    style={{
                      padding: '6px 12px', border: '1.5px solid',
                      borderColor: halaman === i + 1 ? '#2D6A4F' : '#E5E7EB',
                      borderRadius: '8px', fontSize: '13px', fontWeight: '600',
                      backgroundColor: halaman === i + 1 ? '#2D6A4F' : 'white',
                      color: halaman === i + 1 ? 'white' : '#374151',
                      cursor: 'pointer',
                    }}>
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={() => setHalaman(h => Math.min(totalHalaman, h + 1))}
                  disabled={halaman === totalHalaman}
                  style={{
                    padding: '6px 12px', border: '1.5px solid #E5E7EB',
                    borderRadius: '8px', fontSize: '13px', fontWeight: '600',
                    backgroundColor: 'white',
                    color: halaman === totalHalaman ? '#D1D5DB' : '#374151',
                    cursor: halaman === totalHalaman ? 'not-allowed' : 'pointer',
                  }}>
                  ›
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <Login
          onClose={() => setShowModal(false)}
          onLogin={(userData) => { setUser(userData); setShowModal(false) }}
        />
      )}
    </div>
  )
}