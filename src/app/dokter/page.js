'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Menubar from '@/components/menubar'
import Login from '@/components/login'
import useWindowSize from '@/hooks/responsive'
import { Search } from 'lucide-react'

const WARNA_LIST = ['#2D6A4F', '#F4A522', '#4F46E5', '#0891B2', '#7C3AED', '#DC2626']
function warnaAvatar(str) {
  let hash = 0
  for (let i = 0; i < (str?.length || 0); i++) hash = str.charCodeAt(i) + ((hash << 5) - hash)
  return WARNA_LIST[Math.abs(hash) % WARNA_LIST.length]
}

export default function DokterPage() {
  const { width } = useWindowSize()
  const isMobile  = width < 768
  const isDesktop = width >= 1024
  const router    = useRouter()

  const [isOpen, setIsOpen]       = useState(false)
  const [user, setUser]           = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [search, setSearch]       = useState('')
  const [daftarDokter, setDaftarDokter] = useState([])
  const [loading, setLoading]     = useState(true)

  useEffect(() => { setIsOpen(isDesktop) }, [isDesktop])

  useEffect(() => {
    const tersimpan = localStorage.getItem('caas_user')
    if (tersimpan) setUser(JSON.parse(tersimpan))
  }, [])

  useEffect(() => {
    async function fetchDokter() {
      try {
        setLoading(true)
        const res  = await fetch('/api/doctors')
        const data = await res.json()
        setDaftarDokter(Array.isArray(data) ? data : [])
      } catch (err) {
        console.error('Gagal fetch dokter:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchDokter()
  }, [])

  const filtered = daftarDokter.filter(d =>
    (d.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (d.spesialisasi || '').toLowerCase().includes(search.toLowerCase())
  )

  function handleLogin(userData) {
    setUser(userData)
    localStorage.setItem('caas_user', JSON.stringify(userData))
    setShowModal(false)
  }

  function handleLogout() {
    setUser(null)
    localStorage.removeItem('caas_user')
  }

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
        backgroundColor: '#F4F1EC',
        minHeight: '100vh',
      }}>

        <div style={{ marginBottom: 20 }}>
          <h1 style={{ fontSize: isMobile ? 20 : 26, fontWeight: 800, margin: 0 }}>
            <span style={{ color: '#111827' }}>Daftar </span>
            <span style={{ color: '#52B788' }}>Dokter</span>
          </h1>
          <p style={{ fontSize: 13, color: '#6B7280', marginTop: 4 }}>
            Temukan dokter terbaik sesuai kebutuhan kesehatan anda
          </p>
        </div>

        <div style={{ position: 'relative', marginBottom: 24 }}>
          <Search size={16} color="#9CA3AF" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Cari nama dokter atau spesialisasi..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%', padding: '12px 14px 12px 42px',
              border: '1.5px solid #E5E7EB', borderRadius: 12,
              backgroundColor: 'white', fontSize: 13,
              outline: 'none', color: '#374151', boxSizing: 'border-box',
            }}
          />
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#9CA3AF' }}>
            <div style={{ width: 36, height: 36, border: '3px solid #D1FAE5', borderTopColor: '#2D6A4F', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 14px' }} />
            <p style={{ fontSize: 14 }}>Memuat data dokter...</p>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
            gap: 12,
          }}>
            {filtered.length === 0 ? (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px 0', color: '#9CA3AF' }}>
                <p style={{ fontSize: 16, fontWeight: 600 }}>Dokter tidak ditemukan</p>
                <p style={{ fontSize: 13, marginTop: 4 }}>Coba kata kunci lain</p>
              </div>
            ) : (
              filtered.map(dokter => (
                <DokterCard
                  key={dokter._id}
                  dokter={dokter}
                  user={user}
                  onBooking={() => router.push(`/booking?dokterId=${dokter._id}&dokterNama=${encodeURIComponent(dokter.name)}`)}
                  onLoginRequired={() => setShowModal(true)}
                />
              ))
            )}
          </div>
        )}
      </div>

      {showModal && (
        <Login onClose={() => setShowModal(false)} onLogin={handleLogin} />
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}

function DokterCard({ dokter, user, onBooking, onLoginRequired }) {
  const tersedia = dokter.dokterStatus !== 'Nonaktif' && dokter.dokterStatus !== 'Cuti'
  const warna    = warnaAvatar(dokter.name)
  const initial  = (dokter.name || '?').replace('Dr. ', '').charAt(0).toUpperCase()

  const hariSingkat = { Senin: 'Sen', Selasa: 'Sel', Rabu: 'Rab', Kamis: 'Kam', Jumat: 'Jum', Sabtu: 'Sab', Minggu: 'Min' }
  const hariPraktik = (dokter.hariPraktik || []).map(h => hariSingkat[h] || h)

  function handleBookingClick() {
    if (!user) { onLoginRequired(); return }
    onBooking()
  }

  return (
    <div style={{
      backgroundColor: 'white', borderRadius: 16,
      padding: '16px 20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
      display: 'flex', alignItems: 'center', gap: 14,
    }}>
      <div style={{
        width: 48, height: 48, borderRadius: 14,
        backgroundColor: warna, color: 'white', flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 18, fontWeight: 700,
      }}>
        {initial}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 14, fontWeight: 700, color: '#111827', margin: 0 }}>{dokter.name}</p>
        <p style={{ fontSize: 12, color: '#9CA3AF', margin: '2px 0 4px' }}>
          {dokter.spesialisasi || 'Dokter Umum'}
        </p>
        {hariPraktik.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {hariPraktik.map(h => (
              <span key={h} style={{
                fontSize: 10, fontWeight: 600, padding: '2px 7px',
                borderRadius: 99, backgroundColor: '#F0FDF4', color: '#2D6A4F',
              }}>{h}</span>
            ))}
          </div>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8, flexShrink: 0 }}>
        <span style={{
          fontSize: 11, fontWeight: 600,
          color: tersedia ? '#2D6A4F' : '#EF4444',
        }}>
          {tersedia ? '● Tersedia' : `● ${dokter.dokterStatus || 'Tidak tersedia'}`}
        </span>
        <button
          onClick={handleBookingClick}
          style={{
            padding: '7px 16px',
            backgroundColor: tersedia ? '#2D6A4F' : '#D1D5DB',
            color: 'white', border: 'none', borderRadius: 8,
            fontSize: 13, fontWeight: 600,
            cursor: tersedia ? 'pointer' : 'not-allowed',
          }}
        >
          Booking
        </button>
      </div>
    </div>
  )
}