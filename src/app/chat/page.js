'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import Menubar from '@/components/menubar'
import Login from '@/components/login'
import useWindowSize from '@/hooks/responsive'
import useAuth from '@/hooks/useAuth'
import { Send } from 'lucide-react'

function formatWaktu(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (isNaN(d)) return ''
  return d.getHours().toString().padStart(2, '0') + ':' + d.getMinutes().toString().padStart(2, '0')
}

function formatTanggal(dateStr) {
  if (!dateStr) return ''
  const d   = new Date(dateStr)
  const now = new Date()
  const isHariIni = d.toDateString() === now.toDateString()
  if (isHariIni) return 'Hari ini'
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}

const WARNA_LIST = ['#2D6A4F', '#F4A522', '#4F46E5', '#DC2626', '#0891B2', '#7C3AED']
function warnaAvatar(str) {
  let hash = 0
  for (let i = 0; i < (str?.length || 0); i++) hash = str.charCodeAt(i) + ((hash << 5) - hash)
  return WARNA_LIST[Math.abs(hash) % WARNA_LIST.length]
}

function Avatar({ nama, ukuran = 40, online }) {
  const warna = warnaAvatar(nama)
  return (
    <div style={{ position: 'relative', flexShrink: 0 }}>
      <div style={{
        width: ukuran, height: ukuran, borderRadius: '50%',
        backgroundColor: warna, color: 'white',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontWeight: 700, fontSize: Math.round(ukuran * 0.38),
      }}>
        {(nama || '?').charAt(0).toUpperCase()}
      </div>
      {online !== undefined && (
        <div style={{
          position: 'absolute', bottom: 1, right: 1,
          width: 10, height: 10, borderRadius: '50%',
          backgroundColor: online ? '#22C55E' : '#D1D5DB',
          border: '2px solid white',
        }} />
      )}
    </div>
  )
}

const POLL_MS = 3000

export default function ChatPage() {
  const { width } = useWindowSize()
  const isMobile  = width < 768
  const isDesktop = width >= 1024

  const { user, loading, handleLogin, handleLogout } = useAuth()

  const [isOpen, setIsOpen]           = useState(false)
  const [showModal, setShowModal]     = useState(false)
  const [showList, setShowList]       = useState(true)

  const [conversations, setConversations] = useState([])
  const [messages, setMessages]           = useState([])        
  const [aktivConvId, setAktivConvId]     = useState(null)
  const [loadingConv, setLoadingConv]     = useState(false)
  const [loadingMsg, setLoadingMsg]       = useState(false)
  const [sending, setSending]             = useState(false)
  const [input, setInput]                 = useState('')

  const [daftarDokter, setDaftarDokter] = useState([])
  const [showDokterPicker, setShowDokterPicker] = useState(false)

  const bottomRef = useRef(null)
  const inputRef  = useRef(null)
  const pollRef   = useRef(null)

  useEffect(() => { setIsOpen(isDesktop) }, [isDesktop])

  useEffect(() => {
    if (!user || user.role === 'dokter') return
    fetch('/api/doctors')
      .then(r => r.json())
      .then(data => setDaftarDokter(Array.isArray(data) ? data : []))
      .catch(console.error)
  }, [user])

  const loadConversations = useCallback(async () => {
    if (!user?.email) return
    try {
      setLoadingConv(true)
      const res  = await fetch(`/api/chat/conversations?userId=${encodeURIComponent(user.email)}`)
      const data = await res.json()
      setConversations(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Gagal load conversations:', err)
    } finally {
      setLoadingConv(false)
    }
  }, [user?.email])

  useEffect(() => { loadConversations() }, [loadConversations])

  const loadMessages = useCallback(async (convId) => {
    if (!convId || !user?.email) return
    try {
      const res  = await fetch(`/api/chat/messages?conversationId=${convId}&userId=${encodeURIComponent(user.email)}`)
      const data = await res.json()
      if (Array.isArray(data)) {
        setMessages(data)
        loadConversations()
      }
    } catch (err) {
      console.error('Gagal load messages:', err)
    }
  }, [user?.email, loadConversations])

  function pilihConversation(convId) {
    setAktivConvId(convId)
    setMessages([])
    setLoadingMsg(true)
    fetch(`/api/chat/messages?conversationId=${convId}&userId=${encodeURIComponent(user.email)}`)
      .then(r => r.json())
      .then(data => { if (Array.isArray(data)) setMessages(data) })
      .catch(console.error)
      .finally(() => setLoadingMsg(false))
    if (isMobile) setShowList(false)

    clearInterval(pollRef.current)
    pollRef.current = setInterval(() => loadMessages(convId), POLL_MS)
  }

  useEffect(() => {
    return () => clearInterval(pollRef.current)
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function kirim() {
    if (!input.trim() || !aktivConvId || !user || sending) return
    const teks = input.trim()
    setInput('')
    setSending(true)

    const tempMsg = {
      _id:           'temp-' + Date.now(),
      conversationId: aktivConvId,
      dariId:        user.email,
      darNama:       user.name,
      teks,
      dibaca:        false,
      createdAt:     new Date().toISOString(),
    }
    setMessages(prev => [...prev, tempMsg])

    try {
      const res    = await fetch('/api/chat/messages', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          conversationId: aktivConvId,
          dariId:  user.email,
          darNama: user.name,
          teks,
        }),
      })
      const result = await res.json()
      setMessages(prev => prev.map(m => m._id === tempMsg._id ? result : m))
      loadConversations()
    } catch (err) {
      console.error('Gagal kirim pesan:', err)
      setMessages(prev => prev.filter(m => m._id !== tempMsg._id))
    } finally {
      setSending(false)
      inputRef.current?.focus()
    }
  }

  async function mulaiChatDenganDokter(dokter) {
    if (!user) return
    setShowDokterPicker(false)
    try {
      const res  = await fetch('/api/chat/conversations', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          pasienId:   user.email,
          pasienNama: user.name,
          dokterId:   dokter.email,
          dokterNama: dokter.name,
          dokterEmail: dokter.email,
        }),
      })
      const conv = await res.json()
      await loadConversations()
      pilihConversation(conv._id)
    } catch (err) {
      console.error('Gagal buat conversation:', err)
    }
  }

  const convAktif = conversations.find(c => c._id === aktivConvId)

  function namaLawan(conv) {
    if (!conv || !user) return '-'
    return user.email === conv.pasienId ? conv.dokterNama : conv.pasienNama
  }

  function groupByTanggal(msgs) {
    const groups = []
    let lastDate  = null
    msgs.forEach(msg => {
      const tgl = new Date(msg.createdAt).toDateString()
      if (tgl !== lastDate) {
        groups.push({ type: 'divider', label: formatTanggal(msg.createdAt), key: tgl })
        lastDate = tgl
      }
      groups.push({ type: 'msg', data: msg, key: msg._id })
    })
    return groups
  }

  if (loading) return null

  return (
    <div style={{ minHeight: '100vh' }}>
      <Menubar
        user={user}
        isOpen={isOpen}
        setIsOpen={setIsOpen}
        onLoginClick={() => setShowModal(true)}
        onLogout={handleLogout}
      />

      <div style={{
        marginLeft: isDesktop && isOpen ? '240px' : '0',
        transition: 'margin-left 0.25s ease',
        padding: isMobile ? '24px 16px' : '32px',
        backgroundColor: '#F4F1EC', minHeight: '100vh',
      }}>

        {/* Header */}
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: isMobile ? 20 : 26, fontWeight: 800, margin: 0 }}>
            <span style={{ color: '#111827' }}>Health </span>
            <span style={{ color: '#52B788' }}>Chat</span>
          </h1>
          <p style={{ fontSize: 13, color: '#6B7280', marginTop: 4 }}>
            Berkomunikasi langsung dengan dokter pilihan anda
          </p>
        </div>

        {/* Belum login */}
        {!user ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>🔒</div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#111827' }}>Silahkan Login</h2>
            <p style={{ fontSize: 14, color: '#6B7280', marginBottom: 20 }}>Anda harus login untuk menggunakan fitur chat</p>
            <button onClick={() => setShowModal(true)} style={{ padding: '10px 24px', background: '#2D6A4F', color: 'white', border: 'none', borderRadius: 10, fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
              Login
            </button>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : '300px 1fr',
            gap: 16,
            height: isMobile ? 'auto' : 'calc(100vh - 220px)',
          }}>

            {/* ── List Conversations ── */}
            {(!isMobile || showList) && (
              <div style={{
                backgroundColor: 'white', borderRadius: 16,
                boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
                display: 'flex', flexDirection: 'column',
                height: isMobile ? 'auto' : '100%', overflow: 'hidden',
              }}>
                {/* Header list */}
                <div style={{
                  padding: '14px 18px', borderBottom: '1px solid #F3F4F6',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                }}>
                  <span style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>
                    💬 Percakapan ({conversations.length})
                  </span>
                  {/* Tombol chat baru — hanya untuk pasien */}
                  {user.role !== 'dokter' && (
                    <button
                      onClick={() => setShowDokterPicker(p => !p)}
                      title="Mulai chat baru"
                      style={{
                        width: 30, height: 30, borderRadius: '50%',
                        border: 'none', backgroundColor: '#2D6A4F',
                        color: 'white', fontSize: 18, fontWeight: 700,
                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        lineHeight: 1,
                      }}
                    >+</button>
                  )}
                </div>

                {/* Picker dokter */}
                {showDokterPicker && (
                  <div style={{ borderBottom: '1px solid #F3F4F6', backgroundColor: '#F9FFF9' }}>
                    <p style={{ fontSize: 11, fontWeight: 700, color: '#9CA3AF', padding: '10px 18px 6px', margin: 0, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      Pilih Dokter
                    </p>
                    {daftarDokter.length === 0 ? (
                      <p style={{ fontSize: 13, color: '#9CA3AF', padding: '0 18px 12px' }}>Tidak ada dokter tersedia</p>
                    ) : daftarDokter.map(dok => (
                      <div
                        key={dok._id}
                        onClick={() => mulaiChatDenganDokter(dok)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 10,
                          padding: '10px 18px', cursor: 'pointer',
                          borderBottom: '1px solid #F3F4F6',
                        }}
                        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#F0FDF4'}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                      >
                        <Avatar nama={dok.name} ukuran={34} />
                        <div>
                          <p style={{ fontSize: 13, fontWeight: 600, color: '#111827', margin: 0 }}>{dok.name}</p>
                          <p style={{ fontSize: 11, color: '#9CA3AF', margin: '1px 0 0' }}>{dok.spesialisasi || 'Dokter'}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* List */}
                <div style={{ overflowY: 'auto', flex: 1 }}>
                  {loadingConv ? (
                    <div style={{ padding: 32, textAlign: 'center', color: '#9CA3AF', fontSize: 13 }}>Memuat...</div>
                  ) : conversations.length === 0 ? (
                    <div style={{ padding: 32, textAlign: 'center', color: '#9CA3AF', fontSize: 13 }}>
                      {user.role === 'dokter' ? 'Belum ada pasien yang menghubungi' : 'Belum ada percakapan. Mulai chat dengan dokter!'}
                    </div>
                  ) : conversations.map(conv => {
                    const aktif   = aktivConvId === conv._id
                    const lawan   = namaLawan(conv)
                    const terakhir = conv.pesanTerakhir
                    const unread   = conv.unreadCount || 0
                    return (
                      <div
                        key={conv._id}
                        onClick={() => pilihConversation(conv._id)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 12,
                          padding: '13px 18px', cursor: 'pointer',
                          borderBottom: '1px solid #F9FAFB',
                          borderLeft: `3px solid ${aktif ? '#2D6A4F' : 'transparent'}`,
                          backgroundColor: aktif ? '#F0FDF4' : 'white',
                        }}
                        onMouseEnter={e => !aktif && (e.currentTarget.style.backgroundColor = '#F9FAFB')}
                        onMouseLeave={e => !aktif && (e.currentTarget.style.backgroundColor = 'white')}
                      >
                        <Avatar nama={lawan} ukuran={40} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <p style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: 0 }}>{lawan}</p>
                            <span style={{ fontSize: 10, color: '#9CA3AF', flexShrink: 0 }}>
                              {terakhir ? formatWaktu(terakhir.createdAt) : ''}
                            </span>
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 }}>
                            <p style={{
                              fontSize: 12, color: '#9CA3AF', margin: 0,
                              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                              maxWidth: 160,
                            }}>
                              {terakhir ? (terakhir.dariId === user.email ? 'Anda: ' : '') + terakhir.teks : 'Belum ada pesan'}
                            </p>
                            {unread > 0 && (
                              <span style={{
                                fontSize: 10, fontWeight: 700,
                                backgroundColor: '#2D6A4F', color: 'white',
                                borderRadius: 99, padding: '2px 7px', flexShrink: 0,
                              }}>{unread}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* ── Area Chat ── */}
            {(!isMobile || !showList) && (
              <div style={{
                backgroundColor: 'white', borderRadius: 16,
                boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
                display: 'flex', flexDirection: 'column',
                height: isMobile ? '72vh' : '100%', overflow: 'hidden',
              }}>
                {!convAktif ? (
                  /* Empty state */
                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#9CA3AF', gap: 12 }}>
                    <div style={{ fontSize: 48 }}>💬</div>
                    <p style={{ fontSize: 14, fontWeight: 600, margin: 0 }}>Pilih percakapan</p>
                    <p style={{ fontSize: 13, margin: 0 }}>atau mulai chat baru dengan dokter</p>
                  </div>
                ) : (
                  <>
                    {/* Header chat */}
                    <div style={{ padding: '13px 18px', borderBottom: '1px solid #F3F4F6', display: 'flex', alignItems: 'center', gap: 12 }}>
                      {isMobile && (
                        <button onClick={() => setShowList(true)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280', fontSize: 22 }}>‹</button>
                      )}
                      <Avatar nama={namaLawan(convAktif)} ukuran={38} />
                      <div>
                        <p style={{ fontSize: 14, fontWeight: 700, color: '#111827', margin: 0 }}>{namaLawan(convAktif)}</p>
                        <p style={{ fontSize: 11, color: '#9CA3AF', margin: '1px 0 0' }}>
                          {user.email === convAktif.pasienId
                            ? (convAktif.dokterNama ? 'Dokter' : '')
                            : convAktif.pasienNama
                          }
                        </p>
                      </div>
                    </div>

                    {/* Pesan */}
                    <div style={{
                      flex: 1, overflowY: 'auto', padding: '18px 20px',
                      display: 'flex', flexDirection: 'column', gap: 6,
                      backgroundColor: '#FAFAFA',
                    }}>
                      {loadingMsg ? (
                        <div style={{ textAlign: 'center', color: '#9CA3AF', fontSize: 13, marginTop: 40 }}>Memuat pesan...</div>
                      ) : messages.length === 0 ? (
                        <div style={{ textAlign: 'center', color: '#9CA3AF', fontSize: 13, marginTop: 40 }}>Belum ada pesan. Mulai percakapan!</div>
                      ) : (
                        groupByTanggal(messages).map(item => {
                          if (item.type === 'divider') {
                            return (
                              <div key={item.key} style={{ textAlign: 'center', margin: '10px 0 4px' }}>
                                <span style={{ fontSize: 11, color: '#9CA3AF', backgroundColor: '#F3F4F6', padding: '3px 12px', borderRadius: 99 }}>
                                  {item.label}
                                </span>
                              </div>
                            )
                          }
                          const msg    = item.data
                          const dariku = msg.dariId === user.email
                          return (
                            <div key={item.key} style={{
                              display: 'flex', flexDirection: 'column',
                              alignItems: dariku ? 'flex-end' : 'flex-start',
                              marginBottom: 2,
                            }}>
                              <div style={{
                                maxWidth: '65%', padding: '10px 14px',
                                borderRadius: dariku ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                                backgroundColor: dariku ? '#2D6A4F' : 'white',
                                color: dariku ? 'white' : '#111827',
                                fontSize: 13, fontWeight: 500,
                                boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                                opacity: msg._id?.startsWith('temp-') ? 0.6 : 1,
                              }}>
                                {msg.teks}
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 3 }}>
                                <span style={{ fontSize: 10, color: '#9CA3AF' }}>{formatWaktu(msg.createdAt)}</span>
                                {dariku && (
                                  <span style={{ fontSize: 10, color: msg.dibaca ? '#2D6A4F' : '#9CA3AF' }}>
                                    {msg._id?.startsWith('temp-') ? '🕐' : msg.dibaca ? '✓✓' : '✓'}
                                  </span>
                                )}
                              </div>
                            </div>
                          )
                        })
                      )}
                      <div ref={bottomRef} />
                    </div>

                    {/* Input */}
                    <div style={{
                      padding: '12px 16px', borderTop: '1px solid #F3F4F6',
                      display: 'flex', alignItems: 'center', gap: 10, backgroundColor: 'white',
                    }}>
                      <input
                        ref={inputRef}
                        type="text"
                        placeholder="Ketik pesan..."
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && !e.shiftKey && kirim()}
                        style={{
                          flex: 1, padding: '11px 16px',
                          border: '1.5px solid #E5E7EB', borderRadius: 12,
                          backgroundColor: '#F9FAFB', fontSize: 13,
                          outline: 'none', color: '#374151',
                        }}
                      />
                      <button onClick={kirim} disabled={!input.trim() || sending} style={{
                        width: 40, height: 40, border: 'none', borderRadius: 12,
                        backgroundColor: input.trim() && !sending ? '#2D6A4F' : '#E5E7EB',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: input.trim() && !sending ? 'pointer' : 'default', flexShrink: 0,
                        transition: 'background 0.15s',
                      }}>
                        <Send size={16} color={input.trim() && !sending ? 'white' : '#9CA3AF'} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {showModal && <Login onClose={() => setShowModal(false)} onLogin={handleLogin} />}
    </div>
  )
}