const riwayatData = [
  { doctor: 'Dr. Alex', specialty: 'Penyakit Dalam', date: '1 Maret 2026', diagnosis: 'GERD Ringan' },
  { doctor: 'Dr. Badut', specialty: 'Penyakit Dalam', date: '1 Maret 2026', diagnosis: 'GERD Ringan' },
  { doctor: 'Dr. Capung', specialty: 'Penyakit Dalam', date: '1 Maret 2026', diagnosis: 'GERD Ringan' },
]

export default function riwayat({ isMobile }) {
  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '16px',
      boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
      overflow: 'hidden',
    }}>
      <div style={{ padding: '18px 24px', borderBottom: '1px solid #F3F4F6' }}>
        <h3 style={{ fontSize: '15px', fontWeight: '700', color: '#1F2937' }}>
          Riwayat Terakhir
        </h3>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '500px' }}>
          <thead>
            <tr style={{ backgroundColor: '#F9FAFB' }}>
              {['DOKTER', 'TANGGAL', 'DIAGNOSIS', 'STATUS'].map(col => (
                <th key={col} style={{
                  padding: isMobile ? '10px 16px' : '12px 24px',
                  textAlign: 'left',
                  fontSize: '11px', fontWeight: '700',
                  color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.06em',
                }}>
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {riwayatData.map((row, index) => (
              <tr key={index} style={{ borderTop: '1px solid #F9FAFB' }}>
                <td style={{ padding: isMobile ? '12px 16px' : '16px 24px' }}>
                  <p style={{ fontSize: '13px', fontWeight: '600', color: '#1F2937' }}>
                    {row.doctor}
                  </p>
                  <p style={{ fontSize: '12px', color: '#9CA3AF' }}>{row.specialty}</p>
                </td>
                <td style={{ padding: isMobile ? '12px 16px' : '16px 24px', fontSize: '13px', color: '#4B5563' }}>
                  {row.date}
                </td>
                <td style={{ padding: isMobile ? '12px 16px' : '16px 24px', fontSize: '13px', color: '#4B5563' }}>
                  {row.diagnosis}
                </td>
                <td style={{ padding: isMobile ? '12px 16px' : '16px 24px' }}>
                  <span style={{
                    padding: '4px 12px', borderRadius: '100px',
                    fontSize: '11px', fontWeight: '700',
                    backgroundColor: '#D8F3DC', color: '#2D6A4F',
                  }}>
                    Selesai
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}