'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import Responsive from '@/hooks/responsive'
import { LogOut, UserCircle, ChevronRight } from 'lucide-react'

const NAV_CONFIG = {
  user: [
    {
      label: 'Menu',
      items: [
        { label: 'Dashboard',      href: '/dashboard' },
        { label: 'Daftar Dokter',  href: '/dokter' },
        { label: 'Booking Jadwal', href: '/booking' },
      ],
    },
    {
      label: 'Layanan',
      items: [
        { label: 'Riwayat',         href: '/riwayat' },
        { label: 'Chat Konsultasi', href: '/chat' },
        { label: 'Pembayaran',      href: '/pembayaran' },
      ],
    },
  ],

  dokter: [
    {
      label: 'Menu',
      items: [
        { label: 'Dashboard', href: '/dashboard' },
      ],
    },
    {
      label: 'Layanan',
      items: [
        { label: 'Chat Konsultasi', href: '/chat' },
      ],
    },
    {
      label: 'Pengaturan',
      items: [
        { label: 'Jadwal Praktik', href: '/settings-doctor' },
      ],
    },
  ],

  admin: [
    {
      label: 'Menu',
      items: [
        { label: 'Dashboard', href: '/dashboard' },
      ],
    },
    {
      label: 'Layanan',
      items: [
        { label: 'Riwayat',    href: '/riwayat' },
        { label: 'Pembayaran', href: '/pembayaran' },
      ],
    },
    {
      label: 'Lainnya',
      items: [
        { label: 'Admin Panel', href: '/admin' },
      ],
    },
  ],
}

const icons = {
  'Dashboard': (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="3" width="7" height="7" rx="1"/>
      <rect x="14" y="3" width="7" height="7" rx="1"/>
      <rect x="3" y="14" width="7" height="7" rx="1"/>
      <rect x="14" y="14" width="7" height="7" rx="1"/>
    </svg>
  ),
  'Daftar Dokter': (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
      <circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
  'Booking Jadwal': (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="4" width="18" height="18" rx="2"/>
      <line x1="16" y1="2" x2="16" y2="6"/>
      <line x1="8" y1="2" x2="8" y2="6"/>
      <line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
  ),
  'Riwayat': (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10"/>
      <polyline points="12 6 12 12 16 14"/>
    </svg>
  ),
  'Chat Konsultasi': (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    </svg>
  ),
  'Pembayaran': (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <rect x="1" y="4" width="22" height="16" rx="2"/>
      <line x1="1" y1="10" x2="23" y2="10"/>
    </svg>
  ),
  'Admin Panel': (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </svg>
  ),
  'Jadwal Praktik': (
    <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>
  ),
}

const ROLE_BADGE = {
  user:   { label: 'Pasien',  bg: '#E0F2FE', color: '#0369A1' },
  dokter: { label: 'Dokter',  bg: '#D1FAE5', color: '#065F46' },
  admin:  { label: 'Admin',   bg: '#FEF3C7', color: '#92400E' },
}

export default function Menubar({ user, isOpen, setIsOpen, onLoginClick, onLogout }) {
  const pathname = usePathname()
  const { width } = Responsive()

  const isMobile  = width < 768
  const isDesktop = width >= 1024

  const role    = user?.role || 'user'
  const navConf = NAV_CONFIG[role] ?? NAV_CONFIG.user

  return (
    <>
      {!isDesktop && isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          style={{
            position: 'fixed', inset: 0,
            backgroundColor: 'rgba(0,0,0,0.45)',
            zIndex: 50, backdropFilter: 'blur(2px)',
          }}
        />
      )}

      <aside style={{
        position: 'fixed', top: 0, left: 0, bottom: 0,
        width: isMobile ? '80%' : '240px',
        maxWidth: '300px',
        backgroundColor: 'white',
        borderRight: '1px solid #E5E7EB',
        zIndex: 60,
        display: 'flex', flexDirection: 'column',
        transform: isOpen ? 'translateX(0)' : 'translateX(-100%)',
        transition: 'transform 0.25s ease',
        boxShadow: isDesktop ? 'none' : '4px 0 20px rgba(0,0,0,0.08)',
      }}>

        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '18px 20px', borderBottom: '1px solid #F3F4F6',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: 36, height: 36, backgroundColor: '#2D6A4F',
              borderRadius: 10, display: 'flex', alignItems: 'center',
              justifyContent: 'center', color: 'white',
              fontSize: 16, fontWeight: 'bold', flexShrink: 0,
            }}>✚</div>
            <div style={{ fontSize: 17, fontWeight: 800 }}>
              <span style={{ color: '#1B1B1B' }}>CaAS </span>
              <span style={{ color: '#F4A522' }}>Healthy</span>
            </div>
          </div>

          {isMobile && (
            <button
              onClick={() => setIsOpen(false)}
              style={{
                backgroundColor: '#F3F4F6', border: 'none', borderRadius: 8,
                width: 32, height: 32, cursor: 'pointer', color: '#6B7280',
                fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>✕</button>
          )}
        </div>

        <nav style={{ flex: 1, padding: '16px 12px', overflowY: 'auto' }}>
          {navConf.map(section => (
            <NavSection
              key={section.label}
              label={section.label}
              items={section.items}
              pathname={pathname}
              onClose={() => !isDesktop && setIsOpen(false)}
            />
          ))}
        </nav>

        <div style={{ padding: '14px 16px', borderTop: '1px solid #F3F4F6' }}>
          {user ? (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 36, height: 36, borderRadius: '50%',
                  backgroundColor: '#2D6A4F', color: 'white',
                  flexShrink: 0, display: 'flex', alignItems: 'center',
                  justifyContent: 'center', fontWeight: 700, fontSize: 14,
                }}>
                  {user.name?.charAt(0).toUpperCase()}
                </div>

                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <p style={{
                      fontSize: 13, fontWeight: 600, color: '#1F2937',
                      overflow: 'hidden', textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap', margin: 0,
                    }}>
                      {user.name}
                    </p>
                    {ROLE_BADGE[role] && (
                      <span style={{
                        fontSize: 10, fontWeight: 700,
                        padding: '1px 7px', borderRadius: 99,
                        background: ROLE_BADGE[role].bg,
                        color: ROLE_BADGE[role].color,
                        flexShrink: 0,
                      }}>
                        {ROLE_BADGE[role].label}
                      </span>
                    )}
                  </div>
                  <p style={{
                    fontSize: 11, color: '#9CA3AF',
                    overflow: 'hidden', textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap', margin: 0,
                  }}>
                    {user.email}
                  </p>
                </div>

                <button
                  onClick={onLogout}
                  title="Keluar"
                  style={{
                    width: 32, height: 32, flexShrink: 0,
                    backgroundColor: '#FEF2F2', border: '1px solid #FECACA',
                    borderRadius: 8, cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: '#EF4444',
                  }}>
                  <LogOut size={14} />
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={onLoginClick}
              style={{
                width: '100%', padding: '11px 16px',
                background: 'linear-gradient(135deg, #2D6A4F, #52B788)',
                color: 'white', border: 'none', borderRadius: 12,
                fontSize: 13, fontWeight: 700, cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                boxShadow: '0 4px 12px rgba(45,106,79,0.3)',
              }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 30, height: 30, borderRadius: '50%',
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <UserCircle size={18} color="white" />
                </div>
                <div style={{ textAlign: 'left' }}>
                  <p style={{ fontSize: 13, fontWeight: 700, margin: 0 }}>Masuk</p>
                  <p style={{ fontSize: 10, opacity: 0.8, margin: 0 }}>atau daftar baru</p>
                </div>
              </div>
              <ChevronRight size={16} color="white" />
            </button>
          )}
        </div>
      </aside>

      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'fixed', top: 0,
          left: isOpen ? (isMobile ? '80%' : '240px') : '0px',
          transition: 'left 0.25s ease', zIndex: 70,
          backgroundColor: '#2D6A4F', border: 'none',
          borderRadius: '0 8px 8px 0',
          width: 12, height: 48, cursor: 'pointer',
          display: isMobile && isOpen ? 'none' : 'flex',
          alignItems: 'center', justifyContent: 'center',
          boxShadow: '2px 2px 8px rgba(0,0,0,0.15)', padding: 0,
        }}>
        {isOpen ? (
          <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth="3">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
        ) : (
          <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth="3">
            <polyline points="9 18 15 12 9 6"/>
          </svg>
        )}
      </button>
    </>
  )
}

function NavSection({ label, items, pathname, onClose }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <p style={{
        fontSize: 11, fontWeight: 700, color: '#9CA3AF',
        textTransform: 'uppercase', letterSpacing: '0.08em',
        padding: '0 8px', marginBottom: 6,
      }}>
        {label}
      </p>

      {items.map(item => {
        const isActive = pathname === item.href
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClose}
            style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px 12px', borderRadius: 12, marginBottom: 2,
              fontSize: 14, fontWeight: 500, textDecoration: 'none',
              backgroundColor: isActive ? '#2D6A4F' : 'transparent',
              color: isActive ? 'white' : '#6B7280',
              transition: 'background 0.15s',
            }}
          >
            <span style={{ color: isActive ? 'white' : '#9CA3AF', display: 'flex', flexShrink: 0 }}>
              {icons[item.label] ?? (
                <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/>
                </svg>
              )}
            </span>
            {item.label}
          </Link>
        )
      })}
    </div>
  )
}