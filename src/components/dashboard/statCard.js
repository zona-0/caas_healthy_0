export default function StatCard({ icon, value, label, badge, badgeBg, badgeColor }) {
  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '16px',
      padding: '16px 20px',
      boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '6px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '36px', height: '36px',
            borderRadius: '10px',
            backgroundColor: '#EEF6F1',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '18px', flexShrink: 0,
          }}>
            {icon}
          </div>
          <span style={{
            fontSize: '26px', fontWeight: '800', color: '#111827',
          }}>
            {value}
          </span>
        </div>

        <span style={{
          fontSize: '11px', fontWeight: '700',
          padding: '3px 8px', borderRadius: '100px',
          backgroundColor: badgeBg, color: badgeColor,
          whiteSpace: 'nowrap',
        }}>
          {badge}
        </span>
      </div>

      <p style={{ fontSize: '12px', color: '#9CA3AF', margin: 0 }}>
        {label}
      </p>
    </div>
  )
}