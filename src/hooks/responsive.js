'use client'

import { useState, useEffect } from 'react'

export default function Responsive() {
  const [windowSize, setWindowSize] = useState({
    width: 1200, 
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