'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Menubar from '@/components/menubar'
import Login from '@/components/login'
import useWindowSize from '@/hooks/responsive'
import { Search } from 'lucide-react'

const dataDokter = [
  { id: 1, nama: 'Dr. Alex', spesialis: 'Spesialis penyakit dalam', tersedia: true },
  { id: 2, nama: 'Dr. Budi', spesialis: 'Spesialis penyakit dalam', tersedia: true },
  { id: 3, nama: 'Dr. Citra', spesialis: 'Spesialis anak', tersedia: true },
  { id: 4, nama: 'Dr. Denny', spesialis: 'Spesialis neurologi', tersedia: true },
  { id: 5, nama: 'Dr. Eva', spesialis: 'Spesialis kandungan', tersedia: true },
  { id: 6, nama: 'Dr. Fajar', spesialis: 'Spesialis bedah', tersedia: true },
  { id: 7, nama: 'Dr. Gita', spesialis: 'Spesialis kulit', tersedia: true },
  { id: 8, nama: 'Dr. Hendra', spesialis: 'Spesialis jantung', tersedia: false },
  { id: 9, nama: 'Dr. Indah', spesialis: 'Spesialis mata', tersedia: true },
  { id: 10, nama: 'Dr. Joko', spesialis: 'Spesialis THT', tersedia: true },
]

export default function DokterPage() {
  const { width } = useWindowSize()
  const isMobile = width < 768
  const isDesktop = width >= 1024
  const router = useRouter()

  const [isOpen, setIsOpen] = useState(false)
  const [user, setUser] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [search, setSearch] = useState('')

  useEffect(() => {
    if (isDesktop) setIsOpen(true)
    else setIsOpen(false)
  }, [isDesktop])

  const filtered = dataDokter.filter(d =>
    d.nama.toLowerCase().includes(search.toLowerCase()) ||
    d.spesialis.toLowerCase().includes(search.toLowerCase())
  )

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

        {/* Header */}
        <div style={{ marginBottom: '20px' }}>
          <h1 style={{ fontSize: isMobile ? '20px' : '26px', fontWeight: '800', margin: 0 }}>
            <span style={{ color: '#111827' }}>Daftar </span>
            <span style={{ color: '#52B788' }}>Dokter</span>
          </h1>
          <p style={{ fontSize: '13px', color: '#6B7280', marginTop: '4px' }}>
            Temukan dokter terbaik sesuai kebutuhan kesehatan anda
          </p>
        </div>

        {/* Search */}
        <div style={{ position: 'relative', marginBottom: '24px' }}>
          <Search
            size={16} color="#9CA3AF"
            style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }}
          />
          <input
            type="text"
            placeholder="Cari nama dokter....."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%', padding: '12px 14px 12px 42px',
              border: '1.5px solid #E5E7EB', borderRadius: '12px',
              backgroundColor: 'white', fontSize: '13px',
              outline: 'none', color: '#374151',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {/* Grid Dokter */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr',
          gap: '12px',
        }}>
          {filtered.length === 0 ? (
            <div style={{
              gridColumn: '1 / -1', textAlign: 'center',
              padding: '60px 0', color: '#9CA3AF',
            }}>
              <p style={{ fontSize: '16px', fontWeight: '600' }}>Dokter tidak ditemukan</p>
              <p style={{ fontSize: '13px', marginTop: '4px' }}>Coba kata kunci lain</p>
            </div>
          ) : (
            filtered.map(dokter => (
              <DokterCard
                key={dokter.id}
                dokter={dokter}
                onBooking={() => router.push('/booking')}
              />
            ))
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

function DokterCard({ dokter, onBooking }) {
  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '16px',
      padding: '16px 20px',
      boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
      display: 'flex',
      alignItems: 'center',
      gap: '14px',
    }}>
      {/* Avatar */}
      <div style={{
        width: '46px', height: '46px', borderRadius: '14px',
        backgroundColor: '#2D6A4F', color: 'white', flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '18px', fontWeight: '700',
      }}>
        {dokter.nama.split(' ')[1].charAt(0)}
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: '14px', fontWeight: '700', color: '#111827', margin: 0 }}>
          {dokter.nama}
        </p>
        <p style={{ fontSize: '12px', color: '#9CA3AF', margin: '2px 0 0' }}>
          {dokter.spesialis}
        </p>
      </div>

      {/* Kanan: badge + tombol */}
      <div style={{
        display: 'flex', flexDirection: 'column',
        alignItems: 'flex-end', gap: '6px', flexShrink: 0,
      }}>
        {/* Badge tersedia */}
        <span style={{
          fontSize: '11px', fontWeight: '600',
          color: dokter.tersedia ? '#2D6A4F' : '#EF4444',
          display: 'flex', alignItems: 'center', gap: '3px',
        }}>
          {dokter.tersedia ? '✓ Tersedia' : '✕ Tidak tersedia'}
        </span>

        {/* Tombol Booking */}
        <button
          onClick={dokter.tersedia ? onBooking : undefined}
          style={{
            padding: '7px 18px',
            backgroundColor: dokter.tersedia ? '#2D6A4F' : '#D1D5DB',
            color: 'white', border: 'none', borderRadius: '8px',
            fontSize: '13px', fontWeight: '600',
            cursor: dokter.tersedia ? 'pointer' : 'not-allowed',
          }}>
          Booking
        </button>
      </div>
    </div>
  )
}