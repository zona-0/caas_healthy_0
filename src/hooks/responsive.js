'use client'
import { useState, useEffect } from 'react'

export default function responsive() {
  const [windowSize, setWindowSize] = useState({
    width: 1200, // default 
  })

  useEffect(() => {
    setWindowSize({ width: window.innerWidth })

    function handleResize() {
      setWindowSize({ width: window.innerWidth })
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])
  
  return windowSize
}