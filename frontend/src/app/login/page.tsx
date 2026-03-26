'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, Lock, Mail, Crown } from 'lucide-react'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  // Check if user is already logged in
  useEffect(() => {
    const token = localStorage.getItem('token')
    const user = localStorage.getItem('user')
    
    if (token && user) {
      const userData = JSON.parse(user)
      // Redirect to appropriate dashboard based on role
      switch (userData.role) {
        case 'SUPER_ADMIN':
          router.push('/admin')
          break
        case 'BRANCH_MANAGER':
          router.push('/branch-manager')
          break
        case 'MANAGER':
          router.push('/manager')
          break
        case 'CUSTOMER':
          router.push('/dashboard')
          break
        default:
          router.push('/dashboard')
      }
    }
  }, [router])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)
    
    try {
      const response = await fetch('http://localhost:4000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      
      const data = await response.json()
      
      if (response.ok) {
        localStorage.setItem('token', data.token)
        localStorage.setItem('user', JSON.stringify(data.user))
        
        // Redirect based on user role
        switch (data.user.role) {
          case 'SUPER_ADMIN':
            router.push('/admin')
            break
          case 'BRANCH_MANAGER':
            router.push('/branch-manager')
            break
          case 'MANAGER':
            router.push('/manager')
            break
          case 'CUSTOMER':
            router.push('/dashboard')
            break
          default:
            router.push('/dashboard')
        }
      } else {
        // Show specific error message
        if (data.code === 'INVALID_CREDENTIALS') {
          setError('Invalid email or password')
        } else if (data.code === 'SERVER_ERROR') {
          setError('Server error. Please try again later.')
        } else {
          setError(data.error || 'Login failed')
        }
      }
    } catch (error) {
      setError('Network error. Please check your connection.')
    }
    
    setIsLoading(false)
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="card">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-r from-purple-600 to-purple-700 rounded-2xl mx-auto mb-6 flex items-center justify-center floating">
              <Crown className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-4xl font-bold text-white mb-3">Royal Login</h2>
            <p className="text-gray-300 text-lg">Welcome back to Royal Banquet Halls</p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Error Message */}
            {error && (
              <div className="error-message">
                {error}
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field pl-10"
                  placeholder="Enter your email"
                  required
                  autoComplete="email"
                />
              </div>
            </div>
            
            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field pl-10 pr-10"
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            
            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full disabled:opacity-50"
            >
              {isLoading ? 'Logging in...' : 'Login'}
            </button>
          </form>
          
          <div className="flex justify-between items-center mt-6">
              <a href="/register-otp" className="text-purple-400 hover:text-purple-300 text-sm">
                Don't have an account? Register
              </a>
              <a href="/forgot-password" className="text-purple-400 hover:text-purple-300 text-sm">
                Forgot password?
              </a>
            </div>
        </div>
      </div>
    </div>
  )
}
