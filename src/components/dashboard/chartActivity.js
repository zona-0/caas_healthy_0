'use client'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const chartData = [
  { month: 'Jan', person: 30 },
  { month: 'Feb', person: 55 },
  { month: 'Mar', person: 90 },
  { month: 'Apr', person: 65 },
  { month: 'Mei', person: 40 },
]

export default function chartperson() {
  return (
    <div
      style={{
        backgroundColor: 'white',
        borderRadius: '16px',
        padding: '20px',
        boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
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
        Aktivitas Konsultasi
      </h3>

      <ResponsiveContainer width="100%" height={170}>
        <BarChart data={chartData} barSize={28}>
          <XAxis
            dataKey="month"
            tick={{ fontSize: 12, fill: '#9CA3AF' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis hide />
          <Tooltip
            contentStyle={{
              borderRadius: '8px',
              border: 'none',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            }}
            cursor={{ fill: 'rgba(0,0,0,0.04)' }}
          />
          <Bar dataKey="person" radius={[6, 6, 0, 0]}>
            {chartData.map((entry, index) => (
              <Cell
                key={index}
                fill={entry.month === 'Mar' ? '#F4A522' : '#52B788'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}