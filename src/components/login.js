'use client'
import { useState } from 'react'

export default function Login({ onClose, onLogin }) {
  const [tab, setTab] = useState('masuk')
  const [form, setForm] = useState({ name: '', email: 'caAs25@telkom.id', password: '' })
  const [error, setError] = useState('')

  function handleSubmit() {
    if (!form.email || !form.password) {
      setError('Email dan kata sandi wajib diisi.')
      return
    }
    if (tab === 'daftar' && !form.name) {
      setError('Nama lengkap wajib diisi.')
      return
    }
    setError('')
    onLogin({ name: form.name || 'Zona', email: form.email })
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 100,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      backgroundColor: 'rgba(0,0,0,0.45)',
      backdropFilter: 'blur(3px)',
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '20px',
        padding: '36px 32px',
        width: '100%', maxWidth: '380px',
        margin: '0 16px',
        position: 'relative',
        boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
      }}>

        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: '14px', right: '14px',
            background: '#F3F4F6', border: 'none', borderRadius: '50%',
            width: '30px', height: '30px', cursor: 'pointer',
            color: '#6B7280', fontSize: '14px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
          ✕
        </button>

        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{
            display: 'flex', alignItems: 'center',
            justifyContent: 'center', gap: '8px', marginBottom: '4px',
          }}>
            <div style={{
              width: '32px', height: '32px', backgroundColor: '#2D6A4F',
              borderRadius: '8px', display: 'flex', alignItems: 'center',
              justifyContent: 'center', color: 'white', fontWeight: 'bold',
            }}>✚</div>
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
              onClick={() => { setTab(t); setError('') }}
              style={{
                flex: 1, padding: '9px', border: 'none', cursor: 'pointer',
                borderRadius: '9px', fontSize: '14px', fontWeight: '600',
                backgroundColor: tab === t ? 'white' : 'transparent',
                color: tab === t ? '#1F2937' : '#9CA3AF',
                boxShadow: tab === t ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.15s',
              }}>
              {t === 'masuk' ? 'Masuk' : 'Daftar'}
            </button>
          ))}
        </div>

        <div>
          {tab === 'daftar' && (
            <div style={{ marginBottom: '14px' }}>
              <label style={labelStyle}>Nama</label>
              <input
                type="text"
                placeholder="Nama Lengkap...."
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                style={inputStyle}
              />
            </div>
          )}

          <div style={{ marginBottom: '14px' }}>
            <label style={labelStyle}>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              style={inputStyle}
            />
          </div>

          <div style={{ marginBottom: '14px' }}>
            <label style={labelStyle}>Kata Sandi</label>
            <input
              type="password"
              placeholder="Password..."
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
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
            <p style={{ fontSize: '12px', color: '#EF4444', marginBottom: '8px' }}>
              {error}
            </p>
          )}

          <button
            onClick={handleSubmit}
            style={{
              width: '100%', padding: '13px', border: 'none',
              borderRadius: '12px', backgroundColor: '#2D6A4F',
              color: 'white', fontSize: '14px', fontWeight: '800',
              letterSpacing: '0.04em', cursor: 'pointer', marginTop: '4px',
            }}>
            {tab === 'masuk' ? 'MASUK' : 'Buat Akun'}
          </button>
        </div>
      </div>
    </div>
  )
}

const labelStyle = {
  display: 'block', fontSize: '13px',
  fontWeight: '600', color: '#4B5563', marginBottom: '5px',
}

const inputStyle = {
  width: '100%', padding: '11px 14px',
  border: '1.5px solid #E5E7EB', borderRadius: '12px',
  backgroundColor: '#F9FAFB', fontSize: '13px', color: '#1B1B1B', outline: 'none',
}
