const konsultasiData = [
  {
    id: '1',
    doctor: 'Dr. Alex, S.T',
    specialty: 'Kardiologi',
    date: 'Besok',
    time: '10:00WIB',
    isTomorrow: true,
  },
  {
    id: '2',
    doctor: 'Dr. Budi, S.T',
    specialty: 'Penyakit Dalam',
    date: '4 Maret',
    time: '15:00WIB',
    isTomorrow: false,
  },
]

export default function Konsultasi() {
  return (
    <div
      style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        padding: '20px',
        boxShadow: '0 4px 4px rgba(0,0,0,0.06)',
      }}
    >
      <h3
        style={{
          fontSize: '15px',
          fontWeight: '700',
          color: '#1F2937',
          marginBottom: '16px',
        }}
      >
        Konsultasi Mendatang
      </h3>

      {konsultasiData.map(item => (
        <div
          key={item.id}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px',
            borderRadius: '12px',
            backgroundColor: '#F9FAFB',
            marginBottom: '10px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '12px',
                backgroundColor: '#2D6A4F',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: '700',
                fontSize: '16px',
              }}
            >
              {item.doctor.charAt(4)}
            </div>

            <div>
              <p
                style={{
                  fontSize: '17px',
                  fontWeight: '600',
                  color: '#1F2937',
                }}
              >
                {item.doctor}
              </p>
              <p style={{ fontSize: '14px', color: '#9CA3AF' }}>
                {item.specialty}
              </p>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span
              style={{
                fontSize: '12px',
                fontWeight: '700',
                padding: '3px 10px',
                borderRadius: '100px',
                display: 'inline-block',
                backgroundColor: item.isTomorrow ? '#FEF3C7' : '#D8F3DC',
                color: item.isTomorrow ? '#D97706' : '#2D6A4F',
              }}
            >
              {item.date}
            </span>

            <p
              style={{
                fontSize: '14px',
                color: '#9CA3AF',
                marginTop: '4px',
              }}
            >
              {item.time}
            </p>
          </div>
        </div>
      ))}
    </div>
  )
}