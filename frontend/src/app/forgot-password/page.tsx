'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Mail, Lock, Eye, EyeOff, Shield, CheckCircle, Crown } from 'lucide-react'

export default function ForgotPassword() {
  const [step, setStep] = useState(1) // 1: Send OTP, 2: Verify OTP, 3: Success
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [attemptsLeft, setAttemptsLeft] = useState(3)
  const router = useRouter()

  const handleSendOTP = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setIsLoading(true)

    try {
      const response = await fetch('http://localhost:4000/api/auth/send-forgot-password-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })
      
      const data = await response.json()
      
      if (response.ok) {
        const data = await response.json()
        if (data.demoMode) {
          setSuccess(`Password reset OTP sent to ${email}. Check console for demo OTP.`)
        } else {
          setSuccess(`Password reset OTP sent to ${email}. Please check your email.`)
        }
        setStep(2)
      } else {
        if (data.code === 'EMAIL_NOT_FOUND') {
          setError('Email not found in our system. Please check and try again.')
        } else {
          setError(data.error || 'Failed to send OTP')
        }
      }
    } catch (error) {
      setError('Network error. Please check your connection.')
    }
    
    setIsLoading(false)
  }

  const handleVerifyOTP = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch('http://localhost:4000/api/auth/verify-forgot-password-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email,
          otp: otp,
          newPassword: newPassword
        })
      })
      
      const data = await response.json()
      
      if (response.ok) {
        setSuccess('Password reset successfully! Redirecting to login...')
        setStep(3)
        setTimeout(() => {
          router.push('/login')
        }, 2000)
      } else {
        if (data.code === 'OTP_EXPIRED') {
          setError('OTP expired. Please request a new OTP.')
          setStep(1)
        } else if (data.code === 'OTP_INVALID') {
          setError(`Invalid OTP. ${data.attemptsLeft ? `${data.attemptsLeft} attempts left.` : ''}`)
          setAttemptsLeft(data.attemptsLeft || 0)
        } else if (data.code === 'OTP_TOO_MANY_ATTEMPTS') {
          setError('Too many attempts. Please request a new OTP.')
          setStep(1)
        } else {
          setError(data.error || 'Password reset failed')
        }
      }
    } catch (error) {
      setError('Network error. Please check your connection.')
    }
    
    setIsLoading(false)
  }

  const handleResendOTP = async () => {
    setError('')
    setSuccess('')
    setIsLoading(true)

    try {
      const response = await fetch('http://localhost:4000/api/auth/send-forgot-password-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      })
      
      const data = await response.json()
      
      if (response.ok) {
        setSuccess(`New OTP sent to ${email}`)
        setAttemptsLeft(3)
      } else {
        setError(data.error || 'Failed to resend OTP')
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
            <h2 className="text-4xl font-bold text-white mb-3">Royal Password Reset</h2>
            <p className="text-gray-300 text-lg">Recover your Royal Banquet account</p>
          </div>

          {/* Progress Indicator */}
          <div className="flex items-center justify-center mb-8">
            <div className="flex items-center space-x-4">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step >= 1 ? 'bg-purple-600 text-white' : 'bg-gray-300 text-gray-900'
              }`}>
                1
              </div>
              <div className={`w-16 h-1 ${step >= 2 ? 'bg-purple-600' : 'bg-gray-300'}`}></div>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step >= 2 ? 'bg-purple-600 text-white' : 'bg-gray-300 text-gray-900'
              }`}>
                2
              </div>
              <div className={`w-16 h-1 ${step >= 3 ? 'bg-purple-600' : 'bg-gray-300'}`}></div>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step >= 3 ? 'bg-purple-600 text-white' : 'bg-gray-300 text-gray-900'
              }`}>
                3
              </div>
            </div>
          </div>

          {/* Error/Success Messages */}
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}
          
          {success && (
            <div className="success-message">
              {success}
            </div>
          )}

          {/* Step 1: Send OTP */}
          {step === 1 && (
            <form onSubmit={handleSendOTP} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-field pl-10"
                    placeholder="Enter your registered email"
                    required
                    autoComplete="email"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary w-full"
                disabled={isLoading}
              >
                {isLoading ? 'Sending OTP...' : 'Send Reset OTP'}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => router.push('/login')}
                  className="text-gray-900 hover:text-gray-400 text-sm"
                >
                  <ArrowLeft className="w-4 h-4 inline mr-1" />
                  Back to Login
                </button>
              </div>
            </form>
          )}

          {/* Step 2: Verify OTP & New Password */}
          {step === 2 && (
            <form onSubmit={handleVerifyOTP} className="space-y-6">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Mail className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">Check your email</h3>
                <p className="text-gray-900 text-sm mt-2">
                  We sent a 6-digit verification code to<br />
                  <span className="font-medium">{email}</span>
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Enter OTP</label>
                <div className="relative">
                  <Shield className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="input-field pl-10 text-center text-2xl tracking-widest"
                    placeholder="000000"
                    maxLength={6}
                    required
                  />
                </div>
                {attemptsLeft < 3 && (
                  <p className="text-sm text-orange-600 mt-2">
                    {attemptsLeft} attempts remaining
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="input-field pl-10 pr-10"
                    placeholder="Enter new password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-900"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Confirm New Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="input-field pl-10 pr-10"
                    placeholder="Confirm new password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-900"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn-primary w-full"
                disabled={isLoading || otp.length !== 6}
              >
                {isLoading ? 'Resetting Password...' : 'Reset Password'}
              </button>

              <div className="text-center">
                <button
                  type="button"
                  onClick={handleResendOTP}
                  className="text-purple-600 hover:text-purple-700 text-sm font-medium"
                  disabled={isLoading}
                >
                  Didn't receive the code? Resend OTP
                </button>
              </div>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setStep(1)
                    setError('')
                    setSuccess('')
                  }}
                  className="text-gray-900 hover:text-gray-400 text-sm"
                >
                  <ArrowLeft className="w-4 h-4 inline mr-1" />
                  Back to email
                </button>
              </div>
            </form>
          )}

          {/* Step 3: Success */}
          {step === 3 && (
            <div className="text-center py-8">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Password Reset Successful!</h3>
              <p className="text-gray-900 mb-6">
                Your password has been successfully reset. You can now login with your new password.
              </p>
              <div className="space-y-3">
                <button
                  onClick={() => router.push('/login')}
                  className="btn-primary w-full"
                >
                  Go to Login
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
