'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Crown } from 'lucide-react'

export default function SmartLogo() {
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

  const handleLogoClick = (e) => {
    if (isLoggedIn) {
      e.preventDefault()
      router.push(dashboardUrl)
    }
  }

  return (
    <Link 
      href={isLoggedIn ? dashboardUrl : '/'} 
      onClick={handleLogoClick}
      className="flex items-center space-x-3"
    >
      <div className="logo-container w-12 h-12 bg-gradient-to-r from-amber-500 to-orange-600 rounded-xl flex items-center justify-center">
        <Crown className="w-6 h-6 text-white" />
      </div>
      <h1 className="text-2xl font-bold text-royal">Royal Banquet Halls</h1>
    </Link>
  )
}
