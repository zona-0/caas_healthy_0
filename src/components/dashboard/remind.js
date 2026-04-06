export default function remind() {
  return (
    <div style={{
      borderRadius: '16px',
      padding: '16px 20px',
      marginBottom: '24px',
      background: 'linear-gradient(135deg, #2D6A4F 0%, #52B788 100%)',
      color: 'white',
      display: 'flex',
      alignItems: 'flex-start',
      gap: '14px',
    }}>
      <span style={{ fontSize: '22px', marginTop: '2px' }}>🔔</span>
      <div>
        <p style={{
          fontSize: '11px', fontWeight: '700',
          opacity: 0.75, textTransform: 'uppercase', letterSpacing: '0.06em',
        }}>
          Pengingat Sehat
        </p>
        <p style={{ fontSize: '16px', fontWeight: '700', margin: '2px 0' }}>
          Jadwal Kontrol Tekanan darah Anda besok!
        </p>
        <p style={{ fontSize: '12px', opacity: 0.8 }}>
          Dr. Alex | Selasa, 3 Mar 2026 | 10:00 WIB
        </p>
      </div>
    </div>
  )
}