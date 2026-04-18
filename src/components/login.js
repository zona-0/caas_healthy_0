'use client'
import { useState } from 'react'

export default function Login({ onClose, onLogin }) {
  const [tab, setTab] = useState('masuk')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')

  async function handleSubmit() {
    setError('')
    setSuccessMsg('')

    if (!form.email || !form.password) {
      setError('Isi email dan password terlebih dahulu')
      return
    }
    if (tab === 'daftar' && !form.name) {
      setError('Isi nama lengkap terlebih dahulu')
      return
    }
    if (form.password.length < 6) {
      setError('Password minimal 6 karakter')
      return
    }

    setLoading(true)

    try {
      const endpoint =
        tab === 'masuk' ? '/api/auth/login' : '/api/auth/register'

      const body =
        tab === 'masuk'
          ? { email: form.email, password: form.password }
          : { name: form.name, email: form.email, password: form.password }

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Terjadi kesalahan, coba lagi')
        return
      }

      if (tab === 'daftar') {
        setSuccessMsg('Akun berhasil dibuat! Silakan masuk.')
        setTab('masuk')
        setForm({ name: '', email: form.email, password: '' })
        return
      }

      onLogin({ name: data.user.name, email: data.user.email, id: data.user.id, role: data.user.role })

    } catch (err) {
      setError('Tidak dapat terhubung ke server. Cek koneksi internet kamu.')
    } finally {
      setLoading(false)
    }
  }

  const isGateMode = !onClose

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: isGateMode ? '#F4F1EC' : 'rgba(0,0,0,0.45)',
        backdropFilter: isGateMode ? 'none' : 'blur(3px)',
      }}
    >
      {isGateMode && (
        <>
          <div style={{
            position: 'absolute', top: '-80px', right: '-80px',
            width: '360px', height: '360px', borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(45,106,79,0.12) 0%, transparent 70%)',
            pointerEvents: 'none',
          }} />
          <div style={{
            position: 'absolute', bottom: '-100px', left: '-60px',
            width: '400px', height: '400px', borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(82,183,136,0.1) 0%, transparent 70%)',
            pointerEvents: 'none',
          }} />
        </>
      )}

      <div
        style={{
          backgroundColor: 'white',
          borderRadius: '20px',
          padding: '36px 32px',
          width: '100%',
          maxWidth: '380px',
          margin: '0 16px',
          position: 'relative',
          boxShadow: isGateMode
            ? '0 8px 40px rgba(0,0,0,0.10)'
            : '0 20px 60px rgba(0,0,0,0.18)',
        }}
      >
        {onClose && (
          <button
            onClick={onClose}
            style={{
              position: 'absolute', top: '14px', right: '14px',
              background: '#F3F4F6', border: 'none', borderRadius: '50%',
              width: '30px', height: '30px', cursor: 'pointer',
              color: '#6B7280', fontSize: '14px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}
          >
            ✕
          </button>
        )}

        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{
            display: 'flex', alignItems: 'center',
            justifyContent: 'center', gap: '8px', marginBottom: '4px',
          }}>
            <div style={{
              width: '32px', height: '32px', backgroundColor: '#2D6A4F',
              borderRadius: '8px', display: 'flex', alignItems: 'center',
              justifyContent: 'center', color: 'white', fontWeight: 'bold',
            }}>
              ✚
            </div>
            <span style={{ fontSize: '20px', fontWeight: '800', color: '#1B1B1B' }}>CaAS </span>
            <span style={{ fontSize: '20px', fontWeight: '800', color: '#F4A522' }}>Healthy</span>
          </div>
          <p style={{ fontSize: '13px', color: '#9CA3AF' }}>Platform Kesehatan</p>
        </div>

        <div style={{
          display: 'flex', backgroundColor: '#F3F4F6',
          borderRadius: '12px', padding: '4px', marginBottom: '20px',
        }}>
          {['masuk', 'daftar'].map(t => (
            <button
              key={t}
              onClick={() => { setTab(t); setError(''); setSuccessMsg('') }}
              style={{
                flex: 1, padding: '9px', border: 'none', cursor: 'pointer',
                borderRadius: '9px', fontSize: '14px', fontWeight: '600',
                backgroundColor: tab === t ? 'white' : 'transparent',
                color: tab === t ? '#1F2937' : '#9CA3AF',
                boxShadow: tab === t ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.15s',
              }}
            >
              {t === 'masuk' ? 'Masuk' : 'Daftar'}
            </button>
          ))}
        </div>

        {successMsg && (
          <div style={{
            fontSize: '12px', color: '#2D6A4F',
            backgroundColor: '#D8F3DC', borderRadius: '8px',
            padding: '10px 12px', marginBottom: '12px',
            display: 'flex', alignItems: 'center', gap: '6px',
          }}>
            ✓ {successMsg}
          </div>
        )}

        <div>
          {tab === 'daftar' && (
            <div style={{ marginBottom: '14px' }}>
              <label style={labelStyle}>Nama Lengkap</label>
              <input
                type="text"
                placeholder="Masukkan nama lengkap..."
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                style={inputStyle}
              />
            </div>
          )}

          <div style={{ marginBottom: '14px' }}>
            <label style={labelStyle}>Email</label>
            <input
              type="email"
              placeholder="email@example.com"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: '14px' }}>
            <label style={labelStyle}>Kata Sandi</label>
            <input
              type="password"
              placeholder="Minimal 6 karakter..."
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              style={inputStyle}
            />
            {tab === 'masuk' && (
              <div style={{ textAlign: 'right', marginTop: '4px' }}>
                <button style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontSize: '12px', fontWeight: '600', color: '#2D6A4F',
                }}>
                  Lupa Kata Sandi?
                </button>
              </div>
            )}
          </div>

          {error && (
            <div style={{
              fontSize: '12px', color: '#B91C1C',
              backgroundColor: '#FEE2E2', borderRadius: '8px',
              padding: '10px 12px', marginBottom: '12px',
              display: 'flex', alignItems: 'center', gap: '6px',
            }}>
              ⚠ {error}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              width: '100%',
              padding: '13px',
              border: 'none',
              borderRadius: '12px',
              backgroundColor: loading ? '#9CA3AF' : '#2D6A4F',
              color: 'white',
              fontSize: '14px',
              fontWeight: '800',
              letterSpacing: '0.04em',
              cursor: loading ? 'not-allowed' : 'pointer',
              marginTop: '4px',
              transition: 'background-color 0.15s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
          >
            {loading && (
              <span style={{
                width: '14px', height: '14px',
                border: '2px solid rgba(255,255,255,0.4)',
                borderTopColor: 'white',
                borderRadius: '50%',
                display: 'inline-block',
                animation: 'spin 0.7s linear infinite',
              }} />
            )}
            {loading
              ? 'Memproses...'
              : tab === 'masuk' ? 'MASUK' : 'Buat Akun'
            }
          </button>
        </div>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

const labelStyle = {
  display: 'block',
  fontSize: '13px',
  fontWeight: '600',
  color: '#4B5563',
  marginBottom: '5px',
}

const inputStyle = {
  width: '100%',
  padding: '11px 14px',
  border: '1.5px solid #E5E7EB',
  borderRadius: '12px',
  backgroundColor: '#F9FAFB',
  fontSize: '13px',
  color: '#1B1B1B',
  outline: 'none',
  boxSizing: 'border-box',
  transition: 'border-color 0.15s',
}