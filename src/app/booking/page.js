'use client'
import { useState, useEffect } from 'react'
import Menubar from '@/components/menubar'
import Login from '@/components/login'
import ModalPembayaran from '@/components/payment'
import useWindowSize from '@/hooks/responsive'

const jadwalMendatang = [
  {
    id: 1,
    nama: 'Dr. Alex, S.KOM',
    spesialis: 'Kardiologi',
    waktu: 'Besok 10:00 WIB',
    status: 'Upcoming',
    progress: 80,
  },
  {
    id: 2,
    nama: 'Dr. Badut, S.T',
    spesialis: 'Penyakit dalam',
    waktu: '3 Mar 12:00',
    status: null,
    progress: null,
  },
]

const jamPerDokter = {
  'Dr. Alex, S.KOM':  ['08:00','09:00','10:00','11:00','13:00','14:00'],
  'Dr. Budi, S.T':    ['09:00','10:00','11:00','15:00','16:00'],
  'Dr. Citra, Sp.A':  ['08:00','09:00','13:00','14:00','15:00','16:00'],
}

const dokterPerSpesialis = {
  'Penyakit dalam': ['Dr. Budi, S.T'],
  'Kardiologi':     ['Dr. Alex, S.KOM'],
  'Anak':           ['Dr. Citra, Sp.A'],
  'Neurologi':      ['Dr. Alex, S.KOM'],
}

const namaBulan = [
  'Januari','Februari','Maret','April',
  'Mei','Juni','Juli','Agustus',
  'September','Oktober','November','Desember'
]

const hariLabel = ['M','S','S','R','K','J','S']

export default function BookingPage() {
  const { width } = useWindowSize()
  const isMobile = width < 768
  const isTablet = width < 1024
  const isDesktop = width >= 1024

  const [isOpen, setIsOpen] = useState(false)
  const [user, setUser] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [showPembayaran, setShowPembayaran] = useState(false)

  const [spesialis, setSpesialis] = useState('Kardiologi')
  const [dokter, setDokter] = useState('Dr. Alex, S.KOM')
  const [tanggal, setTanggal] = useState('')
  const [selectedJam, setSelectedJam] = useState('')
  const [jenis, setJenis] = useState('Online')
  const [keluhan, setKeluhan] = useState('')

  const [currentMonth, setCurrentMonth] = useState(new Date(2026, 2, 1))
  const [selectedDate, setSelectedDate] = useState(null)

  useEffect(() => {
    if (isDesktop) setIsOpen(true)
    else setIsOpen(false)
  }, [isDesktop])

  useEffect(() => {
    const dokterList = dokterPerSpesialis[spesialis] || []
    setDokter(dokterList[0] || '')
    setSelectedJam('')
  }, [spesialis])

  useEffect(() => {
    setSelectedJam('')
  }, [dokter])

  useEffect(() => {
    if (selectedDate) {
      const d = selectedDate.toString().padStart(2, '0')
      const m = (month + 1).toString().padStart(2, '0')
      setTanggal(`${year}-${m}-${d}`)
    }
  }, [selectedDate])

  const year = currentMonth.getFullYear()
  const month = currentMonth.getMonth()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const firstDay = new Date(year, month, 1).getDay()
  const startOffset = (firstDay + 6) % 7

  const jamTersedia = jamPerDokter[dokter] || []

  const bisaBooking = spesialis && dokter && tanggal && selectedJam && keluhan.trim()

  const tanggalLabel = selectedDate
    ? `${selectedDate} ${namaBulan[month]} ${year}`
    : ''

  return (
    <div style={{ minHeight: '100vh' }}>
      <Menubar
        user={user}
        isOpen={isOpen}
        setIsOpen={setIsOpen}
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
          <h1 style={{
            fontSize: isMobile ? '20px' : '26px',
            fontWeight: '800', color: '#111827', margin: 0,
          }}>
            <span>Booking </span>
            <span style={{ color: '#52B788' }}>Jadwal</span>
          </h1>
          <p style={{ fontSize: '13px', color: '#6B7280', marginTop: '4px' }}>
            Atur jadwal konsultasi anda dengan mudah
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile || isTablet ? '1fr' : '1fr 1.8fr',
          gap: '16px',
          alignItems: 'start',
        }}>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

            <div style={{
              backgroundColor: 'white', borderRadius: '16px',
              padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
            }}>
              <h3 style={{
                fontSize: '15px', fontWeight: '700',
                color: '#111827', marginBottom: '16px',
              }}>
                Jadwal Mendatang
              </h3>

              {jadwalMendatang.map(item => (
                <div key={item.id} style={{
                  display: 'flex', alignItems: 'center',
                  gap: '12px', marginBottom: '12px',
                }}>
                  <div style={{
                    width: '38px', height: '38px', borderRadius: '10px',
                    backgroundColor: '#2D6A4F', color: 'white', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: '700', fontSize: '15px',
                  }}>
                    {item.nama.split(' ')[1].charAt(0)}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '13px', fontWeight: '700', color: '#111827', margin: 0 }}>
                      {item.nama}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                      <span style={{ fontSize: '11px', color: '#9CA3AF' }}>{item.spesialis}</span>
                      {item.progress && (
                        <div style={{ flex: 1, height: '4px', backgroundColor: '#E5E7EB', borderRadius: '2px' }}>
                          <div style={{
                            width: `${item.progress}%`, height: '100%',
                            backgroundColor: '#52B788', borderRadius: '2px',
                          }} />
                        </div>
                      )}
                      <span style={{ fontSize: '11px', color: '#6B7280', whiteSpace: 'nowrap' }}>
                        {item.waktu}
                      </span>
                    </div>
                  </div>

                  {item.status ? (
                    <span style={{
                      fontSize: '11px', fontWeight: '700', flexShrink: 0,
                      padding: '3px 10px', borderRadius: '100px',
                      backgroundColor: '#D8F3DC', color: '#2D6A4F',
                    }}>
                      {item.status}
                    </span>
                  ) : (
                    <span style={{ fontSize: '11px', fontWeight: '700', flexShrink: 0, color: '#F4A522' }}>
                      {item.waktu}
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div style={{
              backgroundColor: 'white', borderRadius: '16px',
              padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
            }}>
              <div style={{
                display: 'flex', alignItems: 'center',
                justifyContent: 'space-between', marginBottom: '16px',
              }}>
                <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#111827', margin: 0 }}>
                  Kalender Jadwal
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    onClick={() => setCurrentMonth(new Date(year, month - 1, 1))}
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: '#6B7280', fontSize: '16px', padding: '2px 6px',
                    }}>‹</button>
                  <span style={{ fontSize: '13px', fontWeight: '600', color: '#374151' }}>
                    {namaBulan[month]} {year}
                  </span>
                  <button
                    onClick={() => setCurrentMonth(new Date(year, month + 1, 1))}
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: '#6B7280', fontSize: '16px', padding: '2px 6px',
                    }}>›</button>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', marginBottom: '8px' }}>
                {hariLabel.map((h, i) => (
                  <div key={i} style={{
                    textAlign: 'center', fontSize: '12px',
                    fontWeight: '700', color: '#9CA3AF', padding: '4px 0',
                  }}>
                    {h}
                  </div>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: '2px' }}>
                {Array.from({ length: startOffset }).map((_, i) => <div key={i} />)}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1
                  const isSelected = day === selectedDate
                  const isToday = day === 2 && month === 2 && year === 2026
                  return (
                    <button
                      key={day}
                      onClick={() => {
                        setSelectedDate(day)
                        setSelectedJam('')
                      }}
                      style={{
                        width: '100%', aspectRatio: '1',
                        border: 'none', borderRadius: '50%',
                        backgroundColor: isSelected ? '#2D6A4F' : 'transparent',
                        color: isSelected ? 'white' : isToday ? '#2D6A4F' : '#374151',
                        fontWeight: isSelected || isToday ? '700' : '400',
                        fontSize: '13px', cursor: 'pointer',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '2px auto', maxWidth: '36px',
                      }}>
                      {day}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div style={{
            backgroundColor: 'white', borderRadius: '16px',
            padding: '28px 32px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
            display: 'flex', flexDirection: 'column', gap: '18px',
          }}>
            <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#111827', margin: 0 }}>
              Form Booking
            </h3>

            <FormField label="Spesialisasi">
              <select
                value={spesialis}
                onChange={e => setSpesialis(e.target.value)}
                style={inputStyle}>
                <option>Kardiologi</option>
                <option>Penyakit dalam</option>
                <option>Anak</option>
                <option>Neurologi</option>
              </select>
            </FormField>

            <FormField label="Pilih Dokter">
              <select
                value={dokter}
                onChange={e => setDokter(e.target.value)}
                style={inputStyle}>
                {(dokterPerSpesialis[spesialis] || []).map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </FormField>

            <FormField label="Tanggal">
              <input
                type="date"
                value={tanggal}
                onChange={e => {
                  setTanggal(e.target.value)
                  const parts = e.target.value.split('-')
                  if (parts.length === 3) {
                    setSelectedDate(parseInt(parts[2]))
                    setCurrentMonth(new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, 1))
                  }
                  setSelectedJam('')
                }}
                style={inputStyle}
              />
            </FormField>

            <FormField label="Waktu">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '6px' }}>
                {jamTersedia.map(jam => (
                  <button
                    key={jam}
                    onClick={() => setSelectedJam(jam)}
                    style={{
                      padding: '10px 4px',
                      border: '1.5px solid',
                      borderColor: selectedJam === jam ? '#2D6A4F' : '#E5E7EB',
                      borderRadius: '10px', fontSize: '13px', fontWeight: '600',
                      backgroundColor: selectedJam === jam ? '#2D6A4F' : 'white',
                      color: selectedJam === jam ? 'white' : '#6B7280',
                      cursor: 'pointer',
                    }}>
                    {jam}
                  </button>
                ))}
              </div>
            </FormField>

            <FormField label="Jenis Konsultasi">
              <select
                value={jenis}
                onChange={e => setJenis(e.target.value)}
                style={inputStyle}>
                <option>Online</option>
                <option>Offline</option>
              </select>
            </FormField>

            <FormField label="Keluhan">
              <textarea
                rows={6}
                value={keluhan}
                placeholder="Jelaskan keluhan anda ...."
                onChange={e => setKeluhan(e.target.value)}
                style={{ ...inputStyle, resize: 'vertical', fontFamily: 'inherit' }}
              />
            </FormField>

            <button
              onClick={() => bisaBooking && setShowPembayaran(true)}
              style={{
                width: '100%', padding: '13px',
                backgroundColor: bisaBooking ? '#2D6A4F' : '#9CA3AF',
                color: 'white', border: 'none', borderRadius: '12px',
                fontSize: '14px', fontWeight: '700',
                cursor: bisaBooking ? 'pointer' : 'not-allowed',
                marginTop: '4px',
                transition: 'background 0.2s',
              }}>
              {!spesialis || !dokter ? 'Pilih Dokter'
                : !tanggal ? 'Pilih Tanggal'
                : !selectedJam ? 'Pilih Jam'
                : !keluhan.trim() ? 'Isi Keluhan'
                : 'Booking & Bayar'}
            </button>
          </div>
        </div>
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

      {showPembayaran && (
        <ModalPembayaran
          onClose={() => setShowPembayaran(false)}
          onBayar={() => {
            setShowPembayaran(false)
            setSelectedDate(null)
            setSelectedJam('')
            setTanggal('')
            setKeluhan('')
          }}
          dokter={dokter}
          spesialis={spesialis}
          tanggal={tanggalLabel || tanggal}
          jam={selectedJam}
          jenis={jenis}
        />
      )}
    </div>
  )
}

function FormField({ label, children }) {
  return (
    <div>
      <label style={{
        display: 'block', fontSize: '12px',
        fontWeight: '600', color: '#6B7280', marginBottom: '6px',
      }}>
        {label}
      </label>
      {children}
    </div>
  )
}

const inputStyle = {
  width: '100%', padding: '13px 16px',
  border: '1.5px solid #E5E7EB', borderRadius: '12px',
  backgroundColor: '#F9FAFB', fontSize: '14px',
  color: '#374151', outline: 'none',
  boxSizing: 'border-box',
}