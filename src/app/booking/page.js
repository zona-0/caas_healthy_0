'use client'
import { useState, useEffect, useCallback } from 'react'
import Menubar from '@/components/menubar'
import Login from '@/components/login'
import Pembayaran from '@/components/payment'
import useWindowSize from '@/hooks/responsive'

const namaBulan = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember']
const hariLabel = ['M','S','S','R','K','J','S']

const STATUS_BADGE = {
  'Upcoming':             { bg: '#D8F3DC', color: '#2D6A4F' },
  'Konfirmasi':           { bg: '#DBEAFE', color: '#2563EB' },
  'Selesai':              { bg: '#F3F4F6', color: '#6B7280' },
  'Batal':                { bg: '#FEE2E2', color: '#DC2626' },
  'Menunggu Pembayaran':  { bg: '#F3E8FF', color: '#7C3AED' },
}

function normalizeDokter(d) {
  return { ...d, _id: d._id?.toString?.() ?? d._id }
}

export default function BookingPage() {
  const { width } = useWindowSize()
  const isMobile  = width < 768
  const isTablet  = width < 1024
  const isDesktop = width >= 1024

  const [isOpen, setIsOpen]               = useState(false)
  const [user, setUser]                   = useState(null)
  const [showModal, setShowModal]         = useState(false)
  const [showPembayaran, setShowPembayaran] = useState(false)
  const [lastBookingId, setLastBookingId] = useState(null)

  const [jadwalList, setJadwalList]       = useState([])
  const [loadingJadwal, setLoadingJadwal] = useState(false)
  const [daftarDokter, setDaftarDokter]   = useState([])
  const [loadingDokter, setLoadingDokter] = useState(true)

  const [spesialis, setSpesialis]         = useState('')
  const [dokter, setDokter]               = useState(null)
  const [tanggal, setTanggal]             = useState('')
  const [selectedJam, setSelectedJam]     = useState('')
  const [jenis, setJenis]                 = useState('Online')
  const [keluhan, setKeluhan]             = useState('')
  const [currentMonth, setCurrentMonth]   = useState(new Date())
  const [selectedDate, setSelectedDate]   = useState(null)

  useEffect(() => { setIsOpen(isDesktop) }, [isDesktop])

  useEffect(() => {
    const tersimpan = localStorage.getItem('caas_user')
    if (tersimpan) setUser(JSON.parse(tersimpan))
  }, [])

  const fetchJadwal = useCallback(async (email) => {
    if (!email) return
    try {
      setLoadingJadwal(true)
      const res  = await fetch(`/api/bookings/my?userId=${encodeURIComponent(email)}`)
      const data = await res.json()
      setJadwalList(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Gagal fetch jadwal', err)
    } finally {
      setLoadingJadwal(false)
    }
  }, [])

  useEffect(() => {
    if (!user?.email) return
    let cancelled = false
    async function run() {
      try {
        setLoadingJadwal(true)
        const res  = await fetch(`/api/bookings/my?userId=${encodeURIComponent(user.email)}`)
        const data = await res.json()
        if (!cancelled) setJadwalList(Array.isArray(data) ? data : [])
      } catch (err) {
        console.error('Gagal fetch jadwal', err)
      } finally {
        if (!cancelled) setLoadingJadwal(false)
      }
    }
    run()
    return () => { cancelled = true }
  }, [user])

  useEffect(() => {
    let cancelled = false
    async function fetchDokter() {
      try {
        setLoadingDokter(true)
        const res  = await fetch('/api/doctors')
        const data = await res.json()
        if (cancelled) return
        const list = Array.isArray(data) ? data.map(normalizeDokter) : []
        setDaftarDokter(list)
        if (list.length > 0) {
          const firstSpesialis = list[0].spesialisasi || 'Umum'
          setSpesialis(firstSpesialis)
          setDokter(list[0])
        }
      } catch (err) {
        console.error('Gagal fetch dokter', err)
      } finally {
        if (!cancelled) setLoadingDokter(false)
      }
    }
    fetchDokter()
    return () => { cancelled = true }
  }, [])

  const spesialisasiList   = [...new Set(daftarDokter.map(d => d.spesialisasi || 'Umum'))]
  const dokterPerSpesialis = daftarDokter.filter(d => (d.spesialisasi || 'Umum') === spesialis)

  useEffect(() => {
    const list = daftarDokter.filter(d => (d.spesialisasi || 'Umum') === spesialis)
    setDokter(list[0] || null)
    setSelectedJam('')
  }, [spesialis, daftarDokter])

  useEffect(() => { setSelectedJam('') }, [dokter])

  const year  = currentMonth.getFullYear()
  const month = currentMonth.getMonth()

  useEffect(() => {
    if (selectedDate) {
      const d = selectedDate.toString().padStart(2, '0')
      const m = (month + 1).toString().padStart(2, '0')
      setTanggal(`${year}-${m}-${d}`)
    }
  }, [selectedDate, year, month])

  function handleLogin(userData) {
    setUser(userData)
    localStorage.setItem('caas_user', JSON.stringify(userData))
    setShowModal(false)
  }

  function handleLogout() {
    setUser(null)
    localStorage.removeItem('caas_user')
    setJadwalList([])
  }

  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDay    = new Date(year, month, 1).getDay()
  const startOffset = (firstDay + 6) % 7

  const jamTersedia  = dokter?.jamPraktik || []
  const tanggalLabel = selectedDate ? `${selectedDate} ${namaBulan[month]} ${year}` : ''
  const bisaBooking  = spesialis && dokter && tanggal && selectedJam && keluhan.trim()

  const jadwalAktif = jadwalList
    .filter(b => !['Selesai', 'Batal'].includes(b.status))
    .sort((a, b) => {
      const da = new Date(`${a.tanggal}T${a.jam || '00:00'}`)
      const db = new Date(`${b.tanggal}T${b.jam || '00:00'}`)
      return da - db
    })

  async function handleBooking() {
    if (!user) { alert('Login dulu'); return }
    if (!bisaBooking) return

    const dataBooking = {
      userId:    user.email,
      nama:      user.nama || user.name,
      spesialis,
      dokter:    dokter?.name || '',
      dokterId:  dokter?._id?.toString?.() || dokter?._id || '',
      tanggal,
      jam:       selectedJam,
      jenis,
      keluhan,
      status:    'Menunggu Pembayaran',
      createdAt: new Date(),
    }

    try {
      const res    = await fetch('/api/bookings', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(dataBooking),
      })
      const result = await res.json()

      if (result.success) {
        const newId = result.data?.insertedId
        setLastBookingId(newId)
        setJadwalList(prev => [{ ...dataBooking, _id: newId }, ...prev])
        setShowPembayaran(true)
      } else {
        alert(result.error || 'Gagal booking')
      }
    } catch (error) {
      console.error('Booking error:', error)
      alert('Server error — cek console untuk detail')
    }
  }

  function handleBayarSelesai() {
    if (lastBookingId) {
      setJadwalList(prev =>
        prev.map(b => b._id === lastBookingId ? { ...b, status: 'Konfirmasi' } : b)
      )
    }
    if (user?.email) fetchJadwal(user.email)
    setShowPembayaran(false)
    setSelectedDate(null)
    setSelectedJam('')
    setTanggal('')
    setKeluhan('')
    setLastBookingId(null)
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
          <h1 style={{ fontSize: isMobile ? '20px' : '26px', fontWeight: '800', color: '#111827', margin: 0 }}>
            <span>Booking </span><span style={{ color: '#52B788' }}>Jadwal</span>
          </h1>
          <p style={{ fontSize: '13px', color: '#6B7280', marginTop: '4px' }}>
            Atur jadwal konsultasi anda dengan mudah
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile || isTablet ? '1fr' : '1fr 1.8fr',
          gap: '16px', alignItems: 'start',
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
              <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#111827', marginBottom: '16px' }}>Jadwal Mendatang</h3>
              {!user ? (
                <div style={{ textAlign: 'center', padding: '16px 0' }}>
                  <p style={{ fontSize: '13px', color: '#9CA3AF', margin: '0 0 12px' }}>Login untuk melihat jadwal Anda</p>
                  <button onClick={() => setShowModal(true)} style={{ padding: '8px 20px', backgroundColor: '#2D6A4F', color: 'white', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' }}>Login</button>
                </div>
              ) : loadingJadwal ? (
                <p style={{ fontSize: '13px', color: '#9CA3AF', textAlign: 'center', padding: '12px 0' }}>Memuat jadwal...</p>
              ) : jadwalAktif.length === 0 ? (
                <p style={{ fontSize: '13px', color: '#9CA3AF', textAlign: 'center', padding: '12px 0' }}>Belum ada jadwal mendatang</p>
              ) : (
                jadwalAktif.map((item, idx) => {
                  const badge   = STATUS_BADGE[item.status] || { bg: '#F3F4F6', color: '#6B7280' }
                  const initial = (item.dokter || '?').charAt(0).toUpperCase()
                  return (
                    <div key={item._id?.toString() || idx} style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: idx < jadwalAktif.length - 1 ? '12px' : 0, paddingBottom: idx < jadwalAktif.length - 1 ? '12px' : 0, borderBottom: idx < jadwalAktif.length - 1 ? '1px solid #F3F4F6' : 'none' }}>
                      <div style={{ width: '38px', height: '38px', borderRadius: '10px', flexShrink: 0, backgroundColor: '#2D6A4F', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '15px' }}>{initial}</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{ fontSize: '13px', fontWeight: '700', color: '#111827', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.dokter || '-'}</p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '3px', flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '11px', color: '#9CA3AF' }}>{item.spesialis || '-'}</span>
                          <span style={{ fontSize: '11px', color: '#D1D5DB' }}>•</span>
                          <span style={{ fontSize: '11px', color: '#6B7280' }}>{item.tanggal}{item.jam ? ` ${item.jam}` : ''}</span>
                          <span style={{ fontSize: '11px', color: '#D1D5DB' }}>•</span>
                          <span style={{ fontSize: '11px', color: '#6B7280' }}>{item.jenis || 'Online'}</span>
                        </div>
                      </div>
                      <span style={{ fontSize: '11px', fontWeight: '700', flexShrink: 0, padding: '3px 10px', borderRadius: '100px', backgroundColor: badge.bg, color: badge.color }}>{item.status || 'Baru'}</span>
                    </div>
                  )
                })
              )}
            </div>

            <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#111827', margin: 0 }}>Kalender Jadwal</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button onClick={() => setCurrentMonth(new Date(year, month - 1, 1))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280', fontSize: '16px', padding: '2px 6px' }}>‹</button>
                  <span style={{ fontSize: '13px', fontWeight: '600', color: '#374151' }}>{namaBulan[month]} {year}</span>
                  <button onClick={() => setCurrentMonth(new Date(year, month + 1, 1))} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280', fontSize: '16px', padding: '2px 6px' }}>›</button>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', marginBottom: '8px' }}>
                {hariLabel.map((h, i) => (<div key={i} style={{ textAlign: 'center', fontSize: '12px', fontWeight: '700', color: '#9CA3AF', padding: '4px 0' }}>{h}</div>))}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: '2px' }}>
                {Array.from({ length: startOffset }).map((_, i) => <div key={i} />)}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1, isSelected = day === selectedDate
                  const now = new Date()
                  const isToday = day === now.getDate() && month === now.getMonth() && year === now.getFullYear()
                  const dateStr = `${year}-${(month+1).toString().padStart(2,'0')}-${day.toString().padStart(2,'0')}`
                  const adaBooking = jadwalList.some(b => b.tanggal === dateStr)
                  return (
                    <button key={day} onClick={() => { setSelectedDate(day); setSelectedJam('') }}
                      style={{ width: '100%', aspectRatio: '1', border: 'none', borderRadius: '50%', backgroundColor: isSelected ? '#2D6A4F' : 'transparent', color: isSelected ? 'white' : isToday ? '#2D6A4F' : '#374151', fontWeight: isSelected || isToday ? '700' : '400', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '2px auto', maxWidth: '36px', position: 'relative' }}>
                      {day}
                      {adaBooking && !isSelected && (<span style={{ width: '4px', height: '4px', borderRadius: '50%', backgroundColor: '#52B788', position: 'absolute', bottom: '3px', left: '50%', transform: 'translateX(-50%)' }} />)}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div style={{ backgroundColor: 'white', borderRadius: '16px', padding: '28px 32px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#111827', margin: 0 }}>Form Booking</h3>

            <FormField label="Spesialisasi">
              {loadingDokter ? (<div style={{ ...inputStyle, color: '#9CA3AF' }}>Memuat spesialisasi...</div>) : (
                <select value={spesialis} onChange={e => setSpesialis(e.target.value)} style={inputStyle}>
                  {spesialisasiList.length === 0 ? <option value="">Belum ada dokter tersedia</option> : spesialisasiList.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              )}
            </FormField>

            <FormField label="Pilih Dokter">
              {loadingDokter ? (<div style={{ ...inputStyle, color: '#9CA3AF' }}>Memuat dokter...</div>)
                : dokterPerSpesialis.length === 0 ? (<div style={{ ...inputStyle, color: '#9CA3AF' }}>Tidak ada dokter untuk spesialisasi ini</div>)
                : (
                  <div style={{ position: 'relative' }}>
                    <select value={dokter?._id || ''} onChange={e => { const found = daftarDokter.find(d => d._id === e.target.value); setDokter(found || null) }} style={{ ...inputStyle, appearance: 'none', paddingLeft: '50px' }}>
                      {dokterPerSpesialis.map(d => (<option key={d._id} value={d._id}>{d.name}</option>))}
                    </select>
                    <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: '28px', height: '28px', borderRadius: '8px', backgroundColor: '#2D6A4F', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '12px', pointerEvents: 'none' }}>
                      {dokter?.name ? dokter.name.charAt(0).toUpperCase() : '?'}
                    </div>
                    <div style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#9CA3AF' }}>▾</div>
                  </div>
                )
              }
              {dokter && (
                <div style={{ marginTop: '8px', padding: '10px 14px', backgroundColor: '#F0FDF4', borderRadius: '10px', border: '1px solid #D8F3DC', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '9px', backgroundColor: '#2D6A4F', color: 'white', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '13px' }}>{(dokter.name || '?').charAt(0).toUpperCase()}</div>
                  <div>
                    <p style={{ fontSize: '13px', fontWeight: '700', color: '#2D6A4F', margin: 0 }}>{dokter.name}</p>
                    <p style={{ fontSize: '11px', color: '#52B788', margin: '2px 0 0' }}>{dokter.spesialisasi || 'Umum'} • {jamTersedia.length} slot jam tersedia</p>
                  </div>
                </div>
              )}
            </FormField>

            <FormField label="Tanggal">
              <input type="date" value={tanggal} onChange={e => { setTanggal(e.target.value); const parts = e.target.value.split('-'); if (parts.length === 3) { setSelectedDate(parseInt(parts[2])); setCurrentMonth(new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, 1)) } setSelectedJam('') }} style={inputStyle} />
            </FormField>

            <FormField label="Waktu">
              {jamTersedia.length === 0 ? (
                <p style={{ fontSize: '13px', color: '#9CA3AF', margin: 0 }}>{dokter ? 'Dokter belum punya jam praktik' : 'Pilih dokter terlebih dahulu'}</p>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '6px' }}>
                  {jamTersedia.map(jam => (<button key={jam} onClick={() => setSelectedJam(jam)} style={{ padding: '10px 4px', border: '1.5px solid', borderColor: selectedJam === jam ? '#2D6A4F' : '#E5E7EB', borderRadius: '10px', fontSize: '13px', fontWeight: '600', backgroundColor: selectedJam === jam ? '#2D6A4F' : 'white', color: selectedJam === jam ? 'white' : '#6B7280', cursor: 'pointer' }}>{jam}</button>))}
                </div>
              )}
            </FormField>

            <FormField label="Jenis Konsultasi">
              <select value={jenis} onChange={e => setJenis(e.target.value)} style={inputStyle}><option>Online</option><option>Offline</option></select>
            </FormField>

            <FormField label="Keluhan">
              <textarea rows={6} value={keluhan} placeholder="Jelaskan keluhan anda ...." onChange={e => setKeluhan(e.target.value)} style={{ ...inputStyle, resize: 'vertical', fontFamily: 'inherit' }} />
            </FormField>

            <button onClick={handleBooking} disabled={!bisaBooking} style={{ width: '100%', padding: '13px', backgroundColor: bisaBooking ? '#2D6A4F' : '#9CA3AF', color: 'white', border: 'none', borderRadius: '12px', fontSize: '14px', fontWeight: '700', cursor: bisaBooking ? 'pointer' : 'not-allowed', marginTop: '4px', transition: 'background 0.2s' }}>
              {loadingDokter ? 'Memuat...' : !spesialis || !dokter ? 'Pilih Dokter' : !tanggal ? 'Pilih Tanggal' : !selectedJam ? 'Pilih Jam' : !keluhan.trim() ? 'Isi Keluhan' : 'Booking & Bayar'}
            </button>
          </div>
        </div>
      </div>

      {showModal && (<Login onClose={() => setShowModal(false)} onLogin={handleLogin} />)}

      {showPembayaran && (
        <Pembayaran
          onClose={() => setShowPembayaran(false)}
          onBayar={handleBayarSelesai}
          dokter={dokter?.name || ''}
          spesialis={spesialis}
          tanggal={tanggalLabel || tanggal}
          jam={selectedJam}
          jenis={jenis}
          bookingId={lastBookingId}
        />
      )}
    </div>
  )
}

function FormField({ label, children }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '12px', fontWeight: '600', color: '#6B7280', marginBottom: '6px' }}>{label}</label>
      {children}
    </div>
  )
}

const inputStyle = {
  width: '100%', padding: '13px 16px',
  border: '1.5px solid #E5E7EB', borderRadius: '12px',
  backgroundColor: '#F9FAFB', fontSize: '14px',
  color: '#374151', outline: 'none', boxSizing: 'border-box',
}