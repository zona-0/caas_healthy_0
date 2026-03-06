'use client'
import { useState, useEffect, useRef } from 'react'
import Menubar from '@/components/menubar'
import Login from '@/components/login'
import useWindowSize from '@/hooks/responsive'
import { Send } from 'lucide-react'

const chatAwal = [
  {
    id: 'alex', nama: 'Dr. A', spesialis: 'Kardiologi',
    online: true, avatar: 'A', warna: '#2D6A4F',
    pesan: [
      { id: 1, dari: 'user',   teks: 'Selamat pagi dok. Saya mau konsultasi', waktu: '09:00' },
      { id: 2, dari: 'dokter', teks: 'Baik. Tolong jelaskan keluhannya', waktu: '09:01' },
      { id: 3, dari: 'user',   teks: 'Saya sering merasa sesak napas dok', waktu: '09:02' },
      { id: 4, dari: 'dokter', teks: 'Sudah berapa lama? Ada riwayat asma?', waktu: '09:03' },
      { id: 5, dari: 'user',   teks: 'Sekitar 3 hari ini, tidak ada riwayat asma', waktu: '09:04' },
      { id: 6, dari: 'dokter', teks: 'Terimakasih sudah konsultasi', waktu: '12:05' },
    ],
  },
  {
    id: 'badut', nama: 'Dr. B', spesialis: 'Penyakit Dalam',
    online: false, avatar: 'B', warna: '#F4A522',
    pesan: [
      { id: 1, dari: 'user',   teks: 'Dok saya mau tanya soal obat', waktu: '08:00' },
      { id: 2, dari: 'dokter', teks: 'Terimakasih sudah menghubungi', waktu: '00:05' },
    ],
  },
]

const balasan = [
  'chat 1',
  'chat 2',
  'chat 3',
  'chat 4',
  'chat 5',
]

function jamSekarang() {
  const now = new Date()
  return now.getHours().toString().padStart(2,'0') + ':' + now.getMinutes().toString().padStart(2,'0')
  // console.log("time: ", now)
}

export default function ChatPage() {
  const { width } = useWindowSize()
  const isMobile  = width < 768
  const isDesktop = width >= 1024

  const [isOpen, setIsOpen]       = useState(false)
  const [user, setUser]           = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [showList, setShowList]   = useState(true)
  const [daftarChat, setDaftarChat] = useState(chatAwal)
  const [aktivId, setAktivId]       = useState('alex')
  const [input, setInput]           = useState('')

  const bottomRef = useRef(null)
  const inputRef  = useRef(null)

  useEffect(() => { setIsOpen(isDesktop) }, [isDesktop])

  useEffect(() => {
    const tersimpan = localStorage.getItem('caas_user')
    if (tersimpan) setUser(JSON.parse(tersimpan))
  }, [])

  useEffect(() => {
    // console.log('[chat] Id:', aktivId, '| tot chat:', chatAktif?.pesan.length)
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [daftarChat, aktivId])

  function handleLogin(userData) {
    setUser(userData)
    localStorage.setItem('caas_user', JSON.stringify(userData))
    setShowModal(false)
  }

  function handleLogout() {
    setUser(null)
    localStorage.removeItem('caas_user')
  }

  const chatAktif = daftarChat.find(c => c.id === aktivId)

  function tambahPesan(idChat, pesanBaru) {
    const hasilBaru = daftarChat.map(chat => {
      if (chat.id !== idChat) return chat
      return {
        id: chat.id, nama: chat.nama, spesialis: chat.spesialis,
        online: chat.online, avatar: chat.avatar, warna: chat.warna,
        pesan: chat.pesan.concat(pesanBaru),
      }
    })
    setDaftarChat(hasilBaru)
    return hasilBaru
  }

  function kirim() {
    if (!input.trim()) return
    const waktu      = jamSekarang()
    const idBaru     = Date.now()
    const teksUser   = input.trim()
    const teksBalasan = balasan[Math.floor(Math.random() * balasan.length)]

    const setelahUser = tambahPesan(aktivId, { id: idBaru, dari: 'user', teks: teksUser, waktu })
    setInput('')
    inputRef.current?.focus()

    setTimeout(() => {
      const hasilBaru = setelahUser.map(chat => {
        if (chat.id !== aktivId) return chat
        return {
          id: chat.id, nama: chat.nama, spesialis: chat.spesialis,
          online: chat.online, avatar: chat.avatar, warna: chat.warna,
          pesan: chat.pesan.concat({ id: idBaru + 1, dari: 'dokter', teks: teksBalasan, waktu }),
        }
      })
      setDaftarChat(hasilBaru)
    }, 1200)
  }

  return (
    <div style={{ minHeight: '100vh' }}>
      <Menubar user={user} isOpen={isOpen} setIsOpen={setIsOpen}
        onLoginClick={() => setShowModal(true)} onLogout={handleLogout} />

      <div style={{
        marginLeft: isDesktop && isOpen ? '240px' : '0',
        transition: 'margin-left 0.25s ease',
        padding: isMobile ? '24px 16px' : '32px',
        backgroundColor: '#F4F1EC', minHeight: '100vh',
      }}>

        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: isMobile ? '20px' : '26px', fontWeight: '800', margin: 0 }}>
            <span style={{ color: '#111827' }}>Pesan </span>
            <span style={{ color: '#52B788' }}>Konsultasi</span>
          </h1>
          <p style={{ fontSize: '13px', color: '#6B7280', marginTop: '4px' }}>
            Berkomunikasi langsung dengan dokter pilihan anda
          </p>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : '280px 1fr',
          gap: '16px',
          height: isMobile ? 'auto' : 'calc(100vh - 220px)',
        }}>

          {(!isMobile || showList) && (
            <div style={{
              backgroundColor: 'white', borderRadius: '16px',
              boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
              display: 'flex', flexDirection: 'column',
              height: isMobile ? 'auto' : '100%', overflow: 'hidden',
            }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid #F3F4F6' }}>
                <span style={{ fontSize: '14px', fontWeight: '700', color: '#111827' }}>
                  💬 Pesan ({daftarChat.length})
                </span>
              </div>

              {daftarChat.map(chat => {
                const aktif    = aktivId === chat.id
                const terakhir = chat.pesan[chat.pesan.length - 1]
                return (
                  <div key={chat.id}
                    onClick={() => { setAktivId(chat.id); if (isMobile) setShowList(false) }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '12px',
                      padding: '14px 20px', cursor: 'pointer',
                      borderBottom: '1px solid #F9FAFB',
                      borderLeft: `3px solid ${aktif ? '#2D6A4F' : 'transparent'}`,
                      backgroundColor: aktif ? '#F0FDF4' : 'white',
                    }}
                    onMouseEnter={e => !aktif && (e.currentTarget.style.backgroundColor = '#F9FAFB')}
                    onMouseLeave={e => !aktif && (e.currentTarget.style.backgroundColor = 'white')}
                  >
                    <div style={{ position: 'relative', flexShrink: 0 }}>
                      <div style={{
                        width: '40px', height: '40px', borderRadius: '50%',
                        backgroundColor: chat.warna, color: 'white',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: '700', fontSize: '15px',
                      }}>
                        {chat.avatar}
                      </div>
                      <div style={{
                        position: 'absolute', bottom: '1px', right: '1px',
                        width: '10px', height: '10px', borderRadius: '50%',
                        backgroundColor: chat.online ? '#22C55E' : '#D1D5DB',
                        border: '2px solid white',
                      }} />
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <p style={{ fontSize: '13px', fontWeight: '700', color: '#111827', margin: 0 }}>{chat.nama}</p>
                        <span style={{ fontSize: '10px', color: '#9CA3AF' }}>{terakhir?.waktu}</span>
                      </div>
                      <p style={{
                        fontSize: '12px', color: '#9CA3AF', margin: '2px 0 0',
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      }}>
                        {terakhir?.teks?.length > 28 ? terakhir.teks.slice(0, 28) + '...' : terakhir?.teks}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {(!isMobile || !showList) && chatAktif && (
            <div style={{
              backgroundColor: 'white', borderRadius: '16px',
              boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
              display: 'flex', flexDirection: 'column',
              height: isMobile ? '70vh' : '100%', overflow: 'hidden',
            }}>
              <div style={{ padding: '14px 20px', borderBottom: '1px solid #F3F4F6', display: 'flex', alignItems: 'center', gap: '12px' }}>
                {isMobile && (
                  <button onClick={() => setShowList(true)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6B7280', fontSize: '20px' }}>
                    ‹
                  </button>
                )}
                <div style={{ position: 'relative' }}>
                  <div style={{
                    width: '38px', height: '38px', borderRadius: '50%',
                    backgroundColor: chatAktif.warna, color: 'white',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: '700', fontSize: '15px',
                  }}>
                    {chatAktif.avatar}
                  </div>
                  <div style={{
                    position: 'absolute', bottom: '1px', right: '1px',
                    width: '9px', height: '9px', borderRadius: '50%',
                    backgroundColor: chatAktif.online ? '#22C55E' : '#D1D5DB',
                    border: '2px solid white',
                  }} />
                </div>
                <div>
                  <p style={{ fontSize: '14px', fontWeight: '700', color: '#111827', margin: 0 }}>{chatAktif.nama}</p>
                  <p style={{ fontSize: '11px', margin: '2px 0 0', color: chatAktif.online ? '#22C55E' : '#9CA3AF' }}>
                    {chatAktif.online ? '● Online' : '● Offline'}
                  </p>
                </div>
              </div>

              <div style={{
                flex: 1, overflowY: 'auto', padding: '20px',
                display: 'flex', flexDirection: 'column', gap: '10px',
                backgroundColor: '#FAFAFA',
              }}>
                {chatAktif.pesan.map(msg => (
                  <div key={msg.id} style={{
                    display: 'flex', flexDirection: 'column',
                    alignItems: msg.dari === 'user' ? 'flex-end' : 'flex-start',
                  }}>
                    <div style={{
                      maxWidth: '65%', padding: '10px 14px',
                      borderRadius: msg.dari === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                      backgroundColor: msg.dari === 'user' ? '#2D6A4F' : 'white',
                      color: msg.dari === 'user' ? 'white' : '#111827',
                      fontSize: '13px', fontWeight: '500',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                    }}>
                      {msg.teks}
                    </div>
                    <span style={{ fontSize: '10px', color: '#9CA3AF', marginTop: '3px' }}>{msg.waktu}</span>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>

              <div style={{
                padding: '12px 16px', borderTop: '1px solid #F3F4F6',
                display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: 'white',
              }}>
                <input
                  ref={inputRef} type="text" placeholder="Ketik Pesan...."
                  value={input} onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && kirim()}
                  style={{
                    flex: 1, padding: '11px 16px',
                    border: '1.5px solid #E5E7EB', borderRadius: '12px',
                    backgroundColor: '#F9FAFB', fontSize: '13px',
                    outline: 'none', color: '#374151',
                  }}
                />
                <button onClick={kirim} style={{
                  width: '40px', height: '40px', border: 'none', borderRadius: '12px',
                  backgroundColor: input.trim() ? '#2D6A4F' : '#E5E7EB',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: input.trim() ? 'pointer' : 'default', flexShrink: 0,
                }}>
                  <Send size={16} color={input.trim() ? 'white' : '#9CA3AF'} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <Login onClose={() => setShowModal(false)} onLogin={handleLogin} />
      )}
    </div>
  )
}