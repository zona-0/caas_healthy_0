'use client'
import { useState, useEffect } from 'react'
import Menubar from '@/components/menubar'
import Login from '@/components/login'
import useWindowSize from '@/hooks/responsive'
import useAuth from '@/hooks/useAuth'

const STATUS_BOOKING = {
  'Konfirmasi':           { bg: '#DBEAFE', color: '#2563EB' },
  'Upcoming':             { bg: '#FEF3C7', color: '#D97706' },
  'Selesai':              { bg: '#D8F3DC', color: '#2D6A4F' },
  'Batal':                { bg: '#FEE2E2', color: '#DC2626' },
  'Menunggu Pembayaran':  { bg: '#F3E8FF', color: '#7C3AED' },
}

const STATUS_DOKTER = {
  'Aktif':    { bg: '#D8F3DC', color: '#2D6A4F' },
  'Cuti':     { bg: '#FEF3C7', color: '#D97706' },
  'Nonaktif': { bg: '#FEE2E2', color: '#DC2626' },
}

const ROLE_BADGE = {
  user:   { label: 'User',   bg: '#E0F2FE', color: '#0369A1' },
  dokter: { label: 'Dokter', bg: '#D1FAE5', color: '#065F46' },
  admin:  { label: 'Admin',  bg: '#FEF3C7', color: '#92400E' },
}

const SPESIALISASI_LIST = [
  'Umum', 'Kardiologi', 'Dermatologi', 'Neurologi',
  'Ortopedi', 'Pediatri', 'Psikiatri', 'Onkologi',
  'Radiologi', 'Gigi', 'THT', 'Mata', 'Urologi',
  'Ginekologi', 'Anestesiologi',
]

function formatWaktu(dateStr) {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  const now = new Date()
  const isToday =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear()
  const jam = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  if (isToday) return `Hari ini ${jam}`
  return `${d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} ${jam}`
}

export default function AdminPage() {
  const { width } = useWindowSize()
  const isMobile  = width < 768
  const isTablet  = width < 1024
  const isDesktop = width >= 1024

  const { user, loading, handleLogin, handleLogout } = useAuth()

  const [isOpen, setIsOpen]       = useState(false)
  const [showModal, setShowModal] = useState(false)

  // Pengaturan sistem
  const [namaPlatform, setNamaPlatform] = useState('caAs Healthy')
  const [emailSupport, setEmailSupport] = useState('caAs25@cps.telkom')
  const [noTelp, setNoTelp]             = useState('+6212345667788')
  const [batasBooking, setBatasBooking] = useState('10')
  const [biaya, setBiaya]               = useState('100')
  const [maintenance, setMaintenance]   = useState('Nonaktif')
  const [simpanOk, setSimpanOk]         = useState(false)

  // Booking dari DB
  const [bookingList, setBookingList]     = useState([])
  const [loadingBooking, setLoadingBooking] = useState(true)

  // Dokter
  const [editDoctorId, setEditDoctorId]                   = useState(null)
  const [editDoctorStatus, setEditDoctorStatus]           = useState('')
  const [editDoctorSpesialisasi, setEditDoctorSpesialisasi] = useState('')
  const [dokterStatusMap, setDokterStatusMap]             = useState({})

  // Manajemen User
  const [daftarUser, setDaftarUser]     = useState([])
  const [loadingUser, setLoadingUser]   = useState(true)
  const [editUserId, setEditUserId]     = useState(null)
  const [editUserRole, setEditUserRole] = useState('')
  const [savingRole, setSavingRole]     = useState(false)
  const [roleOk, setRoleOk]             = useState(null)
  const [searchUser, setSearchUser]     = useState('')

  useEffect(() => { setIsOpen(isDesktop) }, [isDesktop])

  // Fetch users
  useEffect(() => {
    async function fetchUsers() {
      try {
        setLoadingUser(true)
        const res  = await fetch('/api/admin/users')
        const data = await res.json()
        setDaftarUser(data)
      } catch (err) {
        console.error('Gagal fetch users', err)
      } finally {
        setLoadingUser(false)
      }
    }
    fetchUsers()
  }, [])

  // Fetch bookings terbaru
  useEffect(() => {
    async function fetchBookings() {
      try {
        setLoadingBooking(true)
        const res  = await fetch('/api/admin/bookings')
        const data = await res.json()
        setBookingList(Array.isArray(data) ? data : [])
      } catch (err) {
        console.error('Gagal fetch bookings', err)
      } finally {
        setLoadingBooking(false)
      }
    }
    fetchBookings()
  }, [])

  if (loading) return null

  function simpanPengaturan() {
    setSimpanOk(true)
    setTimeout(() => setSimpanOk(false), 2500)
  }

  function mulaiEditDokter(userId, statusSaatIni, spesialisasiSaatIni) {
    setEditDoctorId(userId)
    setEditDoctorStatus(statusSaatIni)
    setEditDoctorSpesialisasi(spesialisasiSaatIni || 'Umum')
  }

  async function simpanEditDokter(userId) {
    try {
      await fetch('/api/admin/users/dokter-status', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: userId,
          dokterStatus: editDoctorStatus,
          spesialisasi: editDoctorSpesialisasi,
        }),
      })
      setDokterStatusMap(prev => ({
        ...prev,
        [userId]: { status: editDoctorStatus, spesialisasi: editDoctorSpesialisasi },
      }))
    } catch (err) {
      console.error('Gagal update data dokter', err)
    }
    setEditDoctorId(null)
  }

  async function simpanEditRole(userId) {
    setSavingRole(true)
    try {
      await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: userId, role: editUserRole }),
      })
      setDaftarUser(prev => prev.map(u =>
        u._id !== userId ? u : { ...u, role: editUserRole }
      ))
      setRoleOk(userId)
      setTimeout(() => setRoleOk(null), 2000)
      setEditUserId(null)
    } catch (err) {
      console.error('Gagal update role', err)
    } finally {
      setSavingRole(false)
    }
  }

  const filteredUsers = daftarUser.filter(u =>
    (u.name  || '').toLowerCase().includes(searchUser.toLowerCase()) ||
    (u.email || '').toLowerCase().includes(searchUser.toLowerCase())
  )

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
            Kelola platform caAs Healthy secara keseluruhan
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)',
          gap: '14px', marginBottom: '24px',
        }}>
          {[
            { icon: '👥', value: daftarUser.length || '...', label: 'Total Pengguna',      note: '↑ 1 tahun ini',         noteColor: '#2D6A4F', bg: '#D8F3DC' },
            { icon: '👨‍⚕️', value: daftarUser.filter(u => u.role === 'dokter').length || 0, label: 'Total Dokter',         note: '+ 6 baru bulan ini',    noteColor: '#D97706', bg: '#FEF3C7' },
            { icon: '💰', value: 'Rp 200 Jt',              label: 'Pendapatan bulan ini', note: '↑ 23% vs bulan lalu',   noteColor: '#2D6A4F', bg: '#EEF2FF' },
          ].map((card, i) => (
            <div key={i} style={{ backgroundColor: 'white', borderRadius: '14px', padding: '16px 20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', backgroundColor: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>{card.icon}</div>
                <div>
                  <p style={{ fontSize: '22px', fontWeight: '800', color: '#111827', margin: 0 }}>{card.value}</p>
                  <p style={{ fontSize: '12px', color: '#9CA3AF', margin: '2px 0 0' }}>{card.label}</p>
                </div>
              </div>
              <p style={{ fontSize: '12px', color: card.noteColor, fontWeight: '600', margin: '10px 0 0' }}>{card.note}</p>
            </div>
          ))}
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile || isTablet ? '1fr' : '1fr 1fr',
          gap: '16px', marginBottom: '24px',
        }}>

          <div style={{ backgroundColor: 'white', borderRadius: '14px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', overflowX: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#111827', margin: 0 }}>Booking Terbaru</h3>
              {!loadingBooking && (
                <span style={{ fontSize: '11px', color: '#9CA3AF', fontWeight: 600 }}>{bookingList.length} booking</span>
              )}
            </div>
            <div style={{ minWidth: '420px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1.2fr 1fr', padding: '8px 12px', backgroundColor: '#F9FAFB', borderRadius: '8px', marginBottom: '4px' }}>
                {['PASIEN','DOKTER','WAKTU','STATUS'].map(col => (
                  <span key={col} style={{ fontSize: '11px', fontWeight: '700', color: '#9CA3AF', letterSpacing: '0.05em' }}>{col}</span>
                ))}
              </div>
              {loadingBooking ? (
                <p style={{ textAlign: 'center', color: '#9CA3AF', padding: '20px', fontSize: 13 }}>Memuat...</p>
              ) : bookingList.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#9CA3AF', padding: '20px', fontSize: 13 }}>Belum ada booking</p>
              ) : (
                bookingList.map((item, idx) => (
                  <div key={item._id?.toString() || idx} style={{
                    display: 'grid', gridTemplateColumns: '1fr 1fr 1.2fr 1fr',
                    alignItems: 'center', padding: '10px 12px',
                    borderBottom: idx < bookingList.length - 1 ? '1px solid #F3F4F6' : 'none',
                  }}>
                    <p style={{ fontSize: '13px', color: '#111827', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.nama || item.userId || '-'}
                    </p>
                    <p style={{ fontSize: '13px', color: '#374151', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {item.dokter || '-'}
                    </p>
                    <p style={{ fontSize: '12px', color: '#6B7280', margin: 0 }}>
                      {item.tanggal && item.jam
                        ? `${item.tanggal} ${item.jam}`
                        : formatWaktu(item.createdAt)}
                    </p>
                    <span style={{
                      fontSize: '11px', fontWeight: '700', padding: '3px 10px', borderRadius: '100px',
                      backgroundColor: STATUS_BOOKING[item.status]?.bg  ?? '#F3F4F6',
                      color:           STATUS_BOOKING[item.status]?.color ?? '#6B7280',
                      display: 'inline-block', width: 'fit-content',
                    }}>
                      {item.status || 'Baru'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div style={{ backgroundColor: 'white', borderRadius: '14px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', overflowX: 'auto' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#111827', margin: '0 0 16px' }}>Manajemen Dokter</h3>
            <div style={{ minWidth: '520px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 0.9fr 0.9fr 0.6fr', padding: '8px 12px', backgroundColor: '#F9FAFB', borderRadius: '8px', marginBottom: '4px' }}>
                {['NAMA','EMAIL','STATUS','SPESIALISASI','AKSI'].map(col => (
                  <span key={col} style={{ fontSize: '11px', fontWeight: '700', color: '#9CA3AF', letterSpacing: '0.05em' }}>{col}</span>
                ))}
              </div>

              {loadingUser ? (
                <p style={{ textAlign: 'center', color: '#9CA3AF', padding: '20px', fontSize: 13 }}>Memuat...</p>
              ) : daftarUser.filter(u => u.role === 'dokter').length === 0 ? (
                <p style={{ textAlign: 'center', color: '#9CA3AF', padding: '20px', fontSize: 13 }}>Belum ada dokter terdaftar</p>
              ) : (
                daftarUser.filter(u => u.role === 'dokter').map((dok, idx, arr) => {
                  const mapEntry     = dokterStatusMap[dok._id]
                  const status       = mapEntry?.status       ?? dok.dokterStatus ?? 'Aktif'
                  const spesialisasi = mapEntry?.spesialisasi ?? dok.spesialisasi ?? 'Umum'
                  const isEditing    = editDoctorId === dok._id

                  return (
                    <div key={dok._id} style={{
                      display: 'grid', gridTemplateColumns: '1.2fr 1fr 0.9fr 0.9fr 0.6fr',
                      alignItems: 'center', padding: '10px 12px',
                      borderBottom: idx < arr.length - 1 ? '1px solid #F3F4F6' : 'none',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{
                          width: 26, height: 26, borderRadius: '50%',
                          backgroundColor: '#D1FAE5', color: '#065F46',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 11, fontWeight: 700, flexShrink: 0,
                        }}>
                          {(dok.name || '?').charAt(0).toUpperCase()}
                        </div>
                        <p style={{ fontSize: '13px', color: '#111827', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {dok.name || '-'}
                        </p>
                      </div>

                      <p style={{ fontSize: '12px', color: '#6B7280', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {dok.email || '-'}
                      </p>

                      {isEditing ? (
                        <select value={editDoctorStatus} onChange={e => setEditDoctorStatus(e.target.value)}
                          style={{ fontSize: '11px', padding: '3px 6px', borderRadius: '8px', border: '1px solid #E5E7EB', outline: 'none' }}>
                          <option>Aktif</option>
                          <option>Cuti</option>
                          <option>Nonaktif</option>
                        </select>
                      ) : (
                        <span style={{
                          fontSize: '11px', fontWeight: '700', padding: '3px 10px', borderRadius: '100px',
                          backgroundColor: STATUS_DOKTER[status]?.bg, color: STATUS_DOKTER[status]?.color,
                          display: 'inline-block', width: 'fit-content',
                        }}>{status}</span>
                      )}

                      {isEditing ? (
                        <select value={editDoctorSpesialisasi} onChange={e => setEditDoctorSpesialisasi(e.target.value)}
                          style={{ fontSize: '11px', padding: '3px 6px', borderRadius: '8px', border: '1px solid #E5E7EB', outline: 'none' }}>
                          {SPESIALISASI_LIST.map(s => <option key={s}>{s}</option>)}
                        </select>
                      ) : (
                        <span style={{
                          fontSize: '11px', fontWeight: '600', padding: '3px 10px', borderRadius: '100px',
                          backgroundColor: '#EEF2FF', color: '#4338CA',
                          display: 'inline-block', width: 'fit-content',
                        }}>
                          {spesialisasi}
                        </span>
                      )}

                      {isEditing ? (
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button onClick={() => simpanEditDokter(dok._id)}
                            style={{ fontSize: '11px', fontWeight: '700', padding: '4px 10px', borderRadius: '8px', border: 'none', backgroundColor: '#2D6A4F', color: 'white', cursor: 'pointer' }}>
                            Simpan
                          </button>
                          <button onClick={() => setEditDoctorId(null)}
                            style={{ fontSize: '11px', padding: '4px 8px', borderRadius: '8px', border: '1px solid #E5E7EB', backgroundColor: 'white', color: '#6B7280', cursor: 'pointer' }}>
                            ✕
                          </button>
                        </div>
                      ) : (
                        <button onClick={() => mulaiEditDokter(dok._id, status, spesialisasi)}
                          style={{ fontSize: '11px', fontWeight: '700', padding: '4px 10px', borderRadius: '8px', border: '1px solid #E5E7EB', backgroundColor: 'white', color: '#374151', cursor: 'pointer' }}>
                          Edit
                        </button>
                      )}
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>

        <div style={{ backgroundColor: 'white', borderRadius: '14px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: 10 }}>
            <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#111827', margin: 0 }}>
              Manajemen User
              <span style={{ marginLeft: 8, fontSize: 12, fontWeight: 600, color: '#9CA3AF' }}>({filteredUsers.length} akun)</span>
            </h3>
            <input
              type="text"
              placeholder="Cari nama / email..."
              value={searchUser}
              onChange={e => setSearchUser(e.target.value)}
              style={{
                padding: '8px 14px', border: '1.5px solid #E5E7EB',
                borderRadius: '10px', fontSize: '13px', outline: 'none',
                backgroundColor: '#F9FAFB', color: '#374151', width: isMobile ? '100%' : '220px',
              }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr 1fr' : '1.5fr 2fr 0.8fr 0.8fr', padding: '8px 12px', backgroundColor: '#F9FAFB', borderRadius: '8px', marginBottom: '4px' }}>
            {(isMobile ? ['NAMA','ROLE','AKSI'] : ['NAMA','EMAIL','ROLE','AKSI']).map(col => (
              <span key={col} style={{ fontSize: '11px', fontWeight: '700', color: '#9CA3AF', letterSpacing: '0.05em' }}>{col}</span>
            ))}
          </div>

          {loadingUser ? (
            <p style={{ textAlign: 'center', color: '#9CA3AF', padding: '20px', fontSize: 13 }}>Memuat data user...</p>
          ) : filteredUsers.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#9CA3AF', padding: '20px', fontSize: 13 }}>Tidak ada user ditemukan</p>
          ) : (
            filteredUsers.map((u, idx) => {
              const role      = u.role || 'user'
              const badge     = ROLE_BADGE[role] || ROLE_BADGE.user
              const isEditing = editUserId === u._id
              const justSaved = roleOk === u._id

              return (
                <div key={u._id} style={{
                  display: 'grid',
                  gridTemplateColumns: isMobile ? '1fr 1fr 1fr' : '1.5fr 2fr 0.8fr 0.8fr',
                  alignItems: 'center', padding: '11px 12px',
                  borderBottom: idx < filteredUsers.length - 1 ? '1px solid #F3F4F6' : 'none',
                  backgroundColor: justSaved ? '#F0FDF4' : 'transparent',
                  transition: 'background 0.3s',
                  borderRadius: justSaved ? 8 : 0,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: '50%',
                      backgroundColor: role === 'admin' ? '#FEF3C7' : role === 'dokter' ? '#D1FAE5' : '#E0F2FE',
                      color: role === 'admin' ? '#92400E' : role === 'dokter' ? '#065F46' : '#0369A1',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 700, flexShrink: 0,
                    }}>
                      {(u.name || '?').charAt(0).toUpperCase()}
                    </div>
                    <p style={{ fontSize: '13px', color: '#111827', margin: 0, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {u.name || '-'}
                    </p>
                  </div>

                  {!isMobile && (
                    <p style={{ fontSize: '12px', color: '#6B7280', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {u.email || '-'}
                    </p>
                  )}

                  {isEditing ? (
                    <select value={editUserRole} onChange={e => setEditUserRole(e.target.value)}
                      style={{ fontSize: '11px', padding: '4px 6px', borderRadius: '8px', border: '1px solid #E5E7EB', outline: 'none', backgroundColor: 'white' }}>
                      <option value="user">User</option>
                      <option value="dokter">Dokter</option>
                      <option value="admin">Admin</option>
                    </select>
                  ) : (
                    <span style={{
                      fontSize: '11px', fontWeight: '700', padding: '3px 10px', borderRadius: '100px',
                      backgroundColor: badge.bg, color: badge.color,
                      display: 'inline-block', width: 'fit-content',
                    }}>
                      {badge.label}
                    </span>
                  )}

                  {isEditing ? (
                    <div style={{ display: 'flex', gap: 4 }}>
                      <button onClick={() => simpanEditRole(u._id)} disabled={savingRole}
                        style={{ fontSize: '11px', fontWeight: '700', padding: '4px 10px', borderRadius: '8px', border: 'none', backgroundColor: '#2D6A4F', color: 'white', cursor: 'pointer' }}>
                        {savingRole ? '...' : 'Simpan'}
                      </button>
                      <button onClick={() => setEditUserId(null)}
                        style={{ fontSize: '11px', fontWeight: '700', padding: '4px 8px', borderRadius: '8px', border: '1px solid #E5E7EB', backgroundColor: 'white', color: '#6B7280', cursor: 'pointer' }}>
                        ✕
                      </button>
                    </div>
                  ) : (
                    <button onClick={() => { setEditUserId(u._id); setEditUserRole(u.role || 'user') }}
                      style={{ fontSize: '11px', fontWeight: '700', padding: '4px 10px', borderRadius: '8px', border: '1px solid #E5E7EB', backgroundColor: 'white', color: '#374151', cursor: 'pointer' }}>
                      Edit
                    </button>
                  )}
                </div>
              )
            })
          )}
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