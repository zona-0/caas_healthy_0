'use client'
import { useState } from 'react'

const metodePembayaran = [
  { id: 'transfer', label: 'Transfer Bank (BCA/BNI/Mandiri/CIMB)', icon: '🏦' },
  { id: 'ewallet', label: 'Gopay / OVO / DANA',                    icon: '📱' },
  { id: 'kartu',   label: 'Kartu Kredit / Debit',                  icon: '💳' },
]

export default function Pembayaran({ onClose, onBayar, dokter, spesialis, tanggal, jam, jenis, bookingId }) {
  const [metode, setMetode]   = useState('transfer')
  const [loading, setLoading] = useState(false)
  const [selesai, setSelesai] = useState(false)

  const biayaKonsultasi = 150000
  const biayaAdmin      = 5000
  const total           = biayaKonsultasi + biayaAdmin

  function formatRupiah(n) {
    return 'Rp ' + n.toLocaleString('id-ID')
  }

  async function handleBayar() {
    setLoading(true)
    try {
      await new Promise(resolve => setTimeout(resolve, 1500))

      if (bookingId) {
        await fetch('/api/bookings/status', {
          method:  'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({ bookingId, status: 'Konfirmasi' }),
        })
      }

      setSelesai(true)
      setTimeout(() => {
        onBayar?.()
        onClose?.()
      }, 2000)
    } catch (err) {
      console.error('Pembayaran error:', err)
      setSelesai(true)
      setTimeout(() => {
        onBayar?.()
        onClose?.()
      }, 2000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      backgroundColor: 'rgba(0,0,0,0.45)',
      backdropFilter: 'blur(3px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '16px',
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '20px',
        width: '100%', maxWidth: '420px',
        boxShadow: '0 24px 60px rgba(0,0,0,0.2)',
        overflow: 'hidden',
        animation: 'slideUp 0.25s ease',
      }}>

        <div style={{
          padding: '18px 24px',
          borderBottom: '1px solid #F3F4F6',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px', height: '32px', borderRadius: '8px',
              backgroundColor: '#FEF3C7',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '16px',
            }}>💳</div>
            <span style={{ fontSize: '16px', fontWeight: '800', color: '#111827' }}>
              Pembayaran
            </span>
          </div>
          <button onClick={onClose} style={{
            background: '#F3F4F6', border: 'none', borderRadius: '50%',
            width: '30px', height: '30px', cursor: 'pointer',
            color: '#6B7280', fontSize: '14px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>✕</button>
        </div>

        <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {selesai ? (
            /* ── SUKSES ── */
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ fontSize: '52px', marginBottom: '12px' }}>✅</div>
              <p style={{ fontSize: '18px', fontWeight: '800', color: '#111827', margin: 0 }}>
                Booking Berhasil!
              </p>
              <p style={{ fontSize: '13px', color: '#6B7280', marginTop: '6px' }}>
                Booking kamu telah dikonfirmasi
              </p>
              <div style={{
                backgroundColor: '#F0FDF4', borderRadius: '12px',
                padding: '12px 16px', marginTop: '16px', textAlign: 'left',
              }}>
                <p style={{ fontSize: '13px', fontWeight: '700', color: '#166534', margin: '0 0 6px 0' }}>
                  Detail Booking
                </p>
                {dokter    && <p style={{ fontSize: '12px', color: '#166534', margin: '2px 0' }}>👨‍⚕️ {dokter}</p>}
                {spesialis && <p style={{ fontSize: '12px', color: '#166534', margin: '2px 0' }}>🩺 {spesialis}</p>}
                {tanggal   && <p style={{ fontSize: '12px', color: '#166534', margin: '2px 0' }}>📅 {tanggal}{jam ? ` | ⏰ ${jam}` : ''}</p>}
                {jenis     && <p style={{ fontSize: '12px', color: '#166534', margin: '2px 0' }}>📍 {jenis}</p>}
                <p style={{ fontSize: '12px', color: '#166534', margin: '6px 0 0', fontWeight: '700' }}>
                  💰 {formatRupiah(total)}
                </p>
              </div>
            </div>
          ) : (
            <>
              <div style={{ backgroundColor: '#F9FAFB', borderRadius: '12px', padding: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '13px', color: '#6B7280' }}>Konsultasi Dokter</span>
                  <span style={{ fontSize: '13px', fontWeight: '600', color: '#111827' }}>
                    {formatRupiah(biayaKonsultasi)}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <span style={{ fontSize: '13px', color: '#6B7280' }}>Biaya Admin</span>
                  <span style={{ fontSize: '13px', fontWeight: '600', color: '#111827' }}>
                    {formatRupiah(biayaAdmin)}
                  </span>
                </div>
                <div style={{
                  borderTop: '1px solid #E5E7EB', paddingTop: '12px',
                  display: 'flex', justifyContent: 'space-between',
                }}>
                  <span style={{ fontSize: '14px', fontWeight: '800', color: '#111827' }}>Total</span>
                  <span style={{ fontSize: '14px', fontWeight: '800', color: '#2D6A4F' }}>
                    {formatRupiah(total)}
                  </span>
                </div>

                {(dokter || tanggal) && (
                  <div style={{
                    marginTop: '12px', paddingTop: '12px',
                    borderTop: '1px solid #E5E7EB',
                    fontSize: '12px', color: '#9CA3AF',
                    display: 'flex', flexDirection: 'column', gap: '3px',
                  }}>
                    {dokter    && <span>👨‍⚕️ {dokter}{spesialis ? ` — ${spesialis}` : ''}</span>}
                    {tanggal   && <span>📅 {tanggal}{jam ? ` | ⏰ ${jam}` : ''}</span>}
                    {jenis     && <span>📍 {jenis}</span>}
                  </div>
                )}
              </div>

              <div>
                <p style={{
                  fontSize: '12px', fontWeight: '700', color: '#6B7280',
                  marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.05em',
                }}>
                  Metode Pembayaran
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {metodePembayaran.map(m => {
                    const isActive = metode === m.id
                    return (
                      <button
                        key={m.id}
                        onClick={() => setMetode(m.id)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: '12px',
                          padding: '13px 16px',
                          border: `1.5px solid ${isActive ? '#2D6A4F' : '#E5E7EB'}`,
                          borderRadius: '12px',
                          backgroundColor: isActive ? '#F0FDF4' : 'white',
                          cursor: 'pointer', textAlign: 'left',
                          transition: 'all 0.15s', width: '100%',
                        }}>
                        <div style={{
                          width: '18px', height: '18px', borderRadius: '50%',
                          border: `2px solid ${isActive ? '#2D6A4F' : '#D1D5DB'}`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          flexShrink: 0,
                        }}>
                          {isActive && (
                            <div style={{
                              width: '9px', height: '9px', borderRadius: '50%',
                              backgroundColor: '#2D6A4F',
                            }} />
                          )}
                        </div>
                        <span style={{ fontSize: '16px' }}>{m.icon}</span>
                        <span style={{
                          fontSize: '13px', fontWeight: isActive ? '700' : '500',
                          color: isActive ? '#2D6A4F' : '#374151',
                        }}>
                          {m.label}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>

              <button
                onClick={handleBayar}
                disabled={loading}
                style={{
                  width: '100%', padding: '14px',
                  backgroundColor: loading ? '#52B788' : '#2D6A4F',
                  color: 'white', border: 'none', borderRadius: '12px',
                  fontSize: '15px', fontWeight: '800',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  transition: 'background 0.2s',
                }}>
                {loading ? (
                  <>
                    <span style={{
                      width: '16px', height: '16px',
                      border: '2px solid rgba(255,255,255,0.4)',
                      borderTopColor: 'white', borderRadius: '50%',
                      display: 'inline-block', animation: 'spin 0.8s linear infinite',
                    }} />
                    Memproses...
                  </>
                ) : (
                  `Bayar ${formatRupiah(total)}`
                )}
              </button>
            </>
          )}
        </div>
      </div>

      <style>{`
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}