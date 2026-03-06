'use client'

import { useState, useEffect } from 'react'
import Sidebar from '@/components/menubar'
import StatCard from '@/components/dashboard/statCard'
import ReminderBanner from '@/components/dashboard/remind'
import Halodek from '@/components/dashboard/konsultasi'
import RiwayatTerakhir from '@/components/dashboard/riwayat'
import ActivityChart from '@/components/dashboard/chartActivity'
import Login from '@/components/login'
import useWindowSize from '@/hooks/responsive'

export default function DashboardPage() {
  const { width } = useWindowSize()
  const isMobile = width < 768
  const isTablet = width < 1024
  const isDesktop = width >= 1024

  const [isOpen, setIsOpen] = useState(false)
  const [user, setUser] = useState(null)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    if (isDesktop) setIsOpen(true)
    else setIsOpen(false)
  }, [isDesktop])

  function handleLogout() {
    setUser(null)
  }

  return (
    <div style={{ minHeight: '100vh' }}>

      <Sidebar
        user={user}
        isOpen={isOpen}
        setIsOpen={setIsOpen}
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
        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: isMobile ? '20px' : '26px', fontWeight: '800', color: '#111827' }}>
            Dashboard
          </h1>
          <p style={{ fontSize: isMobile ? '15px' : '18px', color: '#4B5563', marginTop: '4px' }}>
            Selamat Pagi, <span style={{ color: '#2D6A4F', fontWeight: '700' }}>
              {user ? user.name : 'Zona'}
            </span>
          </p>
          <p style={{ fontSize: '13px', color: '#9CA3AF', marginTop: '2px' }}>
            Senin, 2 Maret 2026
          </p>
        </div>

        <ReminderBanner />

        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : isTablet ? '1fr 1fr' : 'repeat(3, 1fr)',
          gap: '16px', marginBottom: '20px',
        }}>
          <StatCard icon="👤" value="105" label="Total Konsultasi"
            badge="↑ 2 bulan ini" badgeBg="#D8F3DC" badgeColor="#2D6A4F" />
          <StatCard icon="📅" value="4" label="Jadwal Dokter Tersedia Besok"
            badge="Terdekat" badgeBg="#FEF3C7" badgeColor="#D97706" />
          <StatCard icon="⭐" value="4.9" label="Rating Rata-rata"
            badge="★ Sangat Baik" badgeBg="#D8F3DC" badgeColor="#2D6A4F" />
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile || isTablet ? '1fr' : '1fr 1fr',
          gap: '16px', marginBottom: '20px',
        }}>
          <Halodek />
          <ActivityChart />
        </div>

        <RiwayatTerakhir isMobile={isMobile} />
      </div>

      {showModal && (
        <Login
          onClose={() => setShowModal(false)}
          onLogin={(userData) => {
            setUser(userData)
            setShowModal(false)
          }}
        />
      )}

    </div>
  )
}