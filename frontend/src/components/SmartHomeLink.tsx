'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function SmartHomeLink({ className, children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [dashboardUrl, setDashboardUrl] = useState('/dashboard')
  const router = useRouter()

  useEffect(() => {
    const token = localStorage.getItem('token')
    const user = localStorage.getItem('user')
    
    if (token && user) {
      setIsLoggedIn(true)
      const userData = JSON.parse(user)
      
      // Set dashboard URL based on user role
      switch (userData.role) {
        case 'SUPER_ADMIN':
          setDashboardUrl('/admin')
          break
        case 'MANAGER':
          setDashboardUrl('/branch-manager')
          break
        case 'CUSTOMER':
          setDashboardUrl('/dashboard')
          break
        default:
          setDashboardUrl('/dashboard')
      }
    } else {
      setIsLoggedIn(false)
      setDashboardUrl('/')
    }
  }, [])

  const handleHomeClick = (e) => {
    if (isLoggedIn) {
      e.preventDefault()
      router.push(dashboardUrl)
    }
  }

  return (
    <Link 
      href={isLoggedIn ? dashboardUrl : '/'} 
      onClick={handleHomeClick}
      className={className}
    >
      {children}
    </Link>
  )
}
