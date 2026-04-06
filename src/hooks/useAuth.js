import { useState, useEffect } from 'react'

export default function useAuth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    try {
      const tersimpan = localStorage.getItem('caas_user')
      if (tersimpan) {
        setUser(JSON.parse(tersimpan))
      }
    } catch (err) {
      localStorage.removeItem('caas_user')
    } finally {
      setLoading(false)
    }
  }, [])

  function handleLogin(userData) {
    setUser(userData)
    localStorage.setItem('caas_user', JSON.stringify(userData))
  }

  function handleLogout() {
    setUser(null)
    localStorage.removeItem('caas_user')
  }

  return { user, loading, handleLogin, handleLogout }
}