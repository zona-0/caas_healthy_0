'use client'
import { useState, useEffect } from 'react'
import Menubar from '@/components/menubar'
import Login from '@/components/login'
import useWindowSize from '@/hooks/responsive'

const bookingTerbaru = [
  { id: 1, pasien: 'X', dokter: 'Dr. A', waktu: 'Hari ini 14:00', status: 'Konfirmasi' },
  { id: 2, pasien: 'Y', dokter: 'Dr. B', waktu: 'Hari ini 14:00', status: 'Upcoming'   },
  { id: 3, pasien: 'Z', dokter: 'Dr. C', waktu: 'Hari ini 14:00', status: 'Selesai'    },
  { id: 4, pasien: 'H', dokter: 'Dr. D', waktu: 'Hari ini 14:00', status: 'Konfirmasi' },
]

const STATUS_BOOKING = {
  'Konfirmasi': { bg: '#DBEAFE', color: '#2563EB' },
  'Upcoming':   { bg: '#FEF3C7', color: '#D97706' },
  'Selesai':    { bg: '#D8F3DC', color: '#2D6A4F' },
  'Batal':      { bg: '#FEE2E2', color: '#DC2626' },
}

const initialDokter = [
  { id: 1, nama: 'Dr. A',   spesialis: 'Kardiologi',     status: 'Aktif' },
  { id: 2, nama: 'Dr. B',  spesialis: 'Penyakit Dalam', status: 'Cuti'  },
  { id: 3, nama: 'Dr. C',  spesialis: 'Anak',           status: 'Aktif' },
  { id: 4, nama: 'Dr. D',   spesialis: 'Neurologi',      status: 'Cuti'  },
]

const STATUS_DOKTER = {
  'Aktif':    { bg: '#D8F3DC', color: '#2D6A4F' },
  'Cuti':     { bg: '#FEF3C7', color: '#D97706' },
  'Nonaktif': { bg: '#FEE2E2', color: '#DC2626' },
}

export default function AdminPage() {
  const { width } = useWindowSize()
  const isMobile  = width < 768
  const isTablet  = width < 1024
  const isDesktop = width >= 1024

  const [isOpen, setIsOpen]       = useState(false)
  const [user, setUser]           = useState(null)
  const [showModal, setShowModal] = useState(false)

  const [namaPlatform, setNamaPlatform] = useState('caAs Healthy')
  const [emailSupport, setEmailSupport] = useState('caAs25@cps.telkom')
  const [noTelp, setNoTelp]             = useState('+6212345667788')
  const [batasBooking, setBatasBooking] = useState('10')
  const [biaya, setBiaya]               = useState('100')
  const [maintenance, setMaintenance]   = useState('Nonaktif')
  const [simpanOk, setSimpanOk]         = useState(false)

  const [daftarDokter, setDaftarDokter] = useState(initialDokter)
  const [editId, setEditId]             = useState(null)
  const [editStatus, setEditStatus]     = useState('')

  useEffect(() => {
    setIsOpen(isDesktop)
  }, [isDesktop])

  useEffect(() => {
    const tersimpan = localStorage.getItem('caas_user')
    if (tersimpan) {
      const parsed = JSON.parse(tersimpan)
      // console.log('[admin] load:', parsed)
      setUser(parsed)
    } else {
      // console.log('[admin] nouser')
    }
  }, [])

  useEffect(() => {
    // console.log('[admin] user:', user)
  }, [user])

  function handleLogin(userData) {
    // console.log('[admin] log:', userData)
    setUser(userData)
    localStorage.setItem('caas_user', JSON.stringify(userData))
    setShowModal(false)
  }

  function handleLogout() {
    // console.log('[admin] out')
    setUser(null)
    localStorage.removeItem('caas_user')
  }

  function simpanPengaturan() {
    setSimpanOk(true)
    setTimeout(() => setSimpanOk(false), 2500)
  }

  function mulaiEdit(dokter) {
    setEditId(dokter.id)
    setEditStatus(dokter.status)
  }

  function simpanEdit(id) {
    const hasil = daftarDokter.map(d => {
      if (d.id !== id) return d
      return { id: d.id, nama: d.nama, spesialis: d.spesialis, status: editStatus }
    })
    setDaftarDokter(hasil)
    setEditId(null)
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
        backgroundColor: '#F4F1EC', minHeight: '100vh',
      }}>

        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: isMobile ? '20px' : '26px', fontWeight: '800', margin: 0 }}>
            <span style={{ color: '#111827' }}>Admin </span>
            <span style={{ color: '#52B788' }}>Panel</span>
          </h1>
          <p style={{ fontSize: '13px', color: '#6B7280', marginTop: '4px' }}>
            kelola platform caAs Healthy secara keseluruhan
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
          gap: '14px', marginBottom: '24px',
        }}>
          <div style={{ backgroundColor: 'white', borderRadius: '14px', padding: '16px 20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: '#D8F3DC', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>👥</div>
              <div>
                <p style={{ fontSize: '22px', fontWeight: '800', color: '#111827', margin: 0 }}>3000</p>
                <p style={{ fontSize: '12px', color: '#9CA3AF', margin: '2px 0 0' }}>Total Pengguna</p>
              </div>
            </div>
            <p style={{ fontSize: '12px', color: '#2D6A4F', fontWeight: '600', margin: '10px 0 0' }}>↑ 1 tahun ini</p>
          </div>

          <div style={{ backgroundColor: 'white', borderRadius: '14px', padding: '16px 20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: '#FEF3C7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>👨‍⚕️</div>
              <div>
                <p style={{ fontSize: '22px', fontWeight: '800', color: '#111827', margin: 0 }}>200</p>
                <p style={{ fontSize: '12px', color: '#9CA3AF', margin: '2px 0 0' }}>Total Dokter</p>
              </div>
            </div>
            <p style={{ fontSize: '12px', color: '#D97706', fontWeight: '600', margin: '10px 0 0' }}>+ 6 baru bulan ini</p>
          </div>

          <div style={{ backgroundColor: 'white', borderRadius: '14px', padding: '16px 20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: '#EEF2FF', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>💰</div>
              <div>
                <p style={{ fontSize: '22px', fontWeight: '800', color: '#111827', margin: 0 }}>Rp 200 Jt</p>
                <p style={{ fontSize: '12px', color: '#9CA3AF', margin: '2px 0 0' }}>Pendapatan bulan ini</p>
              </div>
            </div>
            <p style={{ fontSize: '12px', color: '#2D6A4F', fontWeight: '600', margin: '10px 0 0' }}>↑ 23% vs bulan lalu</p>
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile || isTablet ? '1fr' : '1fr 1fr',
          gap: '16px', marginBottom: '24px',
        }}>
          <div style={{ backgroundColor: 'white', borderRadius: '14px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#111827', margin: '0 0 16px' }}>Booking Terbaru</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.2fr 1fr', padding: '8px 12px', backgroundColor: '#F9FAFB', borderRadius: '8px', marginBottom: '4px' }}>
              {['PASIEN','DOKTER','WAKTU','STATUS'].map(col => (
                <span key={col} style={{ fontSize: '11px', fontWeight: '700', color: '#9CA3AF', letterSpacing: '0.05em' }}>{col}</span>
              ))}
            </div>
            {bookingTerbaru.map((item, idx) => (
              <div key={item.id} style={{
                display: 'grid', gridTemplateColumns: '1fr 1fr 1.2fr 1fr',
                alignItems: 'center', padding: '10px 12px',
                borderBottom: idx < bookingTerbaru.length - 1 ? '1px solid #F3F4F6' : 'none',
              }}>
                <p style={{ fontSize: '13px', color: '#111827', margin: 0 }}>{item.pasien}</p>
                <p style={{ fontSize: '13px', color: '#374151', margin: 0 }}>{item.dokter}</p>
                <p style={{ fontSize: '12px', color: '#6B7280', margin: 0 }}>{item.waktu}</p>
                <span style={{
                  fontSize: '11px', fontWeight: '700', padding: '3px 10px', borderRadius: '100px',
                  backgroundColor: STATUS_BOOKING[item.status]?.bg,
                  color: STATUS_BOOKING[item.status]?.color,
                  display: 'inline-block', width: 'fit-content',
                }}>{item.status}</span>
              </div>
            ))}
          </div>

          <div style={{ backgroundColor: 'white', borderRadius: '14px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#111827', margin: '0 0 16px' }}>Manajemen Dokter</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr 0.8fr 0.6fr', padding: '8px 12px', backgroundColor: '#F9FAFB', borderRadius: '8px', marginBottom: '4px' }}>
              {['DOKTER','SPESIALISASI','STATUS','AKSI'].map(col => (
                <span key={col} style={{ fontSize: '11px', fontWeight: '700', color: '#9CA3AF', letterSpacing: '0.05em' }}>{col}</span>
              ))}
            </div>
            {daftarDokter.map((dok, idx) => (
              <div key={dok.id} style={{
                display: 'grid', gridTemplateColumns: '1fr 1.2fr 0.8fr 0.6fr',
                alignItems: 'center', padding: '10px 12px',
                borderBottom: idx < daftarDokter.length - 1 ? '1px solid #F3F4F6' : 'none',
              }}>
                <p style={{ fontSize: '13px', color: '#111827', margin: 0 }}>{dok.nama}</p>
                <p style={{ fontSize: '12px', color: '#6B7280', margin: 0 }}>{dok.spesialis}</p>
                {editId === dok.id ? (
                  <select value={editStatus} onChange={e => setEditStatus(e.target.value)}
                    style={{ fontSize: '11px', padding: '3px 6px', borderRadius: '8px', border: '1px solid #E5E7EB', outline: 'none' }}>
                    <option>Aktif</option>
                    <option>Cuti</option>
                    <option>Nonaktif</option>
                  </select>
                ) : (
                  <span style={{
                    fontSize: '11px', fontWeight: '700', padding: '3px 10px', borderRadius: '100px',
                    backgroundColor: STATUS_DOKTER[dok.status]?.bg,
                    color: STATUS_DOKTER[dok.status]?.color,
                    display: 'inline-block', width: 'fit-content',
                  }}>{dok.status}</span>
                )}
                {editId === dok.id ? (
                  <button onClick={() => simpanEdit(dok.id)} style={{
                    fontSize: '11px', fontWeight: '700', padding: '4px 10px', borderRadius: '8px',
                    border: 'none', backgroundColor: '#2D6A4F', color: 'white', cursor: 'pointer',
                  }}>Simpan</button>
                ) : (
                  <button onClick={() => mulaiEdit(dok)} style={{
                    fontSize: '11px', fontWeight: '700', padding: '4px 10px', borderRadius: '8px',
                    border: '1px solid #E5E7EB', backgroundColor: 'white', color: '#374151', cursor: 'pointer',
                  }}>Edit</button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div style={{ backgroundColor: 'white', borderRadius: '14px', padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
          <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#111827', margin: '0 0 20px' }}>Pengaturan Sistem</h3>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: '16px' }}>
            <FormField label="Nama Platform">
              <input value={namaPlatform} onChange={e => setNamaPlatform(e.target.value)} style={inputStyle} />
            </FormField>
            <FormField label="Nomor Telp">
              <input value={noTelp} onChange={e => setNoTelp(e.target.value)} style={inputStyle} />
            </FormField>
            <FormField label="Email Support">
              <input value={emailSupport} onChange={e => setEmailSupport(e.target.value)} style={inputStyle} />
            </FormField>
            <FormField label="Batas Booking/hari">
              <input value={batasBooking} onChange={e => setBatasBooking(e.target.value)} style={inputStyle} />
            </FormField>
            <FormField label="Biaya Platform (%)">
              <input value={biaya} onChange={e => setBiaya(e.target.value)} style={inputStyle} />
            </FormField>
            <FormField label="Mode Maintenance">
              <select value={maintenance} onChange={e => setMaintenance(e.target.value)} style={inputStyle}>
                <option>Nonaktif</option>
                <option>Aktif</option>
              </select>
            </FormField>
          </div>
          <div style={{ marginTop: '20px', display: 'flex', alignItems: 'center', gap: '14px' }}>
            <button onClick={simpanPengaturan} style={{
              padding: '12px 28px', backgroundColor: '#2D6A4F',
              color: 'white', border: 'none', borderRadius: '12px',
              fontSize: '14px', fontWeight: '700', cursor: 'pointer',
            }}>Simpan Perubahan</button>
            {simpanOk && (
              <span style={{ fontSize: '13px', color: '#2D6A4F', fontWeight: '600' }}>✅ Perubahan disimpan!</span>
            )}
          </div>
        </div>
      </div>

      {showModal && (
        <Login onClose={() => setShowModal(false)} onLogin={handleLogin} />
      )}
    </div>
  )
}

function FormField({ label, children }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#6B7280', marginBottom: '6px' }}>
        {label}
      </label>
      {children}
    </div>
  )
}

const inputStyle = {
  width: '100%', padding: '11px 14px',
  border: '1.5px solid #E5E7EB', borderRadius: '10px',
  backgroundColor: '#F9FAFB', fontSize: '13px',
  color: '#374151', outline: 'none', boxSizing: 'border-box',
}