'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Calendar, Users, DollarSign, Plus, Edit, LogOut, MapPin, Phone, Mail, CheckCircle, XCircle } from 'lucide-react'

export default function BranchManagerDashboard() {
  const [user, setUser] = useState(null)
  const [branch, setBranch] = useState(null)
  const [bookings, setBookings] = useState([])
  const [showOfflineBooking, setShowOfflineBooking] = useState(false)
  const [offlineBookingForm, setOfflineBookingForm] = useState({
    customerName: '',
    phone: '',
    eventType: '',
    date: '',
    guestCount: '',
    totalPrice: ''
  })
  const router = useRouter()

  useEffect(() => {
    const userData = localStorage.getItem('user')
    const token = localStorage.getItem('token')
    
    if (!userData || !token) {
      router.push('/login')
      return
    }
    
    const parsedUser = JSON.parse(userData)
    if (parsedUser.role !== 'BRANCH_MANAGER') {
      router.push('/dashboard')
      return
    }
    
    setUser(parsedUser)
    fetchBranchData()
  }, [])

  const fetchBranchData = async () => {
    try {
      const token = localStorage.getItem('token')
      const userData = JSON.parse(localStorage.getItem('user'))
      
      const [bookingsRes, branchRes] = await Promise.all([
        fetch('http://localhost:4000/api/bookings', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`http://localhost:4000/api/branches/${userData.branchId}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ])

      const bookingsData = await bookingsRes.json()
      const branchData = await branchRes.json()

      setBranch(branchData)
      
      // Filter bookings for this branch
      const branchBookings = bookingsData.filter(b => b.branchId === userData.branchId)
      setBookings(branchBookings)
    } catch (error) {
      console.error('Failed to fetch branch data')
    }
  }

  const handleAcceptBooking = async (bookingId) => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`http://localhost:4000/api/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'CONFIRMED' })
      })

      if (response.ok) {
        fetchBranchData() // Refresh bookings
      }
    } catch (error) {
      console.error('Failed to accept booking')
    }
  }

  const handleRejectBooking = async (bookingId) => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`http://localhost:4000/api/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'REJECTED' })
      })

      if (response.ok) {
        fetchBranchData() // Refresh bookings
      }
    } catch (error) {
      console.error('Failed to reject booking')
    }
  }

  const handleOfflineBooking = async (e) => {
    e.preventDefault()
    try {
      const token = localStorage.getItem('token')
      const userData = JSON.parse(localStorage.getItem('user'))
      
      const response = await fetch('http://localhost:4000/api/bookings/offline', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          branchId: userData.branchId,
          customerName: offlineBookingForm.customerName,
          phone: offlineBookingForm.phone,
          email: offlineBookingForm.phone + '@offline.com', // Generate email for offline bookings
          eventType: offlineBookingForm.eventType,
          date: offlineBookingForm.date,
          guestCount: offlineBookingForm.guestCount,
          totalPrice: offlineBookingForm.totalPrice
        })
      })

      if (response.ok) {
        setShowOfflineBooking(false)
        setOfflineBookingForm({
          customerName: '',
          phone: '',
          eventType: '',
          date: '',
          guestCount: '',
          totalPrice: ''
        })
        fetchBranchData() // Refresh bookings
      } else {
        const error = await response.json()
        console.error('Failed to create offline booking:', error)
      }
    } catch (error) {
      console.error('Failed to create offline booking:', error)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/')
  }

  if (!user || !branch) return <div className="flex justify-center items-center min-h-screen">Loading...</div>

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg"></div>
              <h1 className="text-2xl font-bold text-gray-900">Branch Manager - {branch.name}</h1>
            </div>
            <button 
              onClick={handleLogout}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Branch Information */}
        <div className="card mb-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-6">Branch Information</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex items-center text-gray-600">
                <MapPin className="w-4 h-4 mr-2" />
                {branch.address}, {branch.area}
              </div>
              <div className="flex items-center text-gray-600">
                <Phone className="w-4 h-4 mr-2" />
                {branch.phone}
              </div>
              <div className="flex items-center text-gray-600">
                <Mail className="w-4 h-4 mr-2" />
                {branch.email}
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center text-gray-600">
                <Users className="w-4 h-4 mr-2" />
                Capacity: {branch.capacity}
              </div>
              <div className="flex items-center text-gray-600">
                <DollarSign className="w-4 h-4 mr-2" />
                ₹{branch.pricePerDay}/day
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <button
            onClick={() => setShowOfflineBooking(true)}
            className="card hover:shadow-lg transition-shadow cursor-pointer text-left bg-green-50 border-green-200"
          >
            <div className="flex items-center space-x-4">
              <Plus className="w-12 h-12 text-green-600" />
              <div>
                <h4 className="text-lg font-semibold text-gray-900">Add Offline Booking</h4>
                <p className="text-gray-600 text-sm">Create booking for walk-in customers</p>
              </div>
            </div>
          </button>
        </div>

        {/* Pending Bookings */}
        <div className="card mb-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-6">Pending Bookings ({bookings.filter(b => b.status === 'PENDING').length})</h3>
          <div className="space-y-4">
            {bookings.filter(b => b.status === 'PENDING').map((booking) => (
              <div key={booking.id} className="border border-yellow-200 bg-yellow-50 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{booking.event?.type || 'Event'}</h4>
                    <p className="text-gray-600 text-sm">{booking.customerName || 'Customer'}</p>
                    <p className="text-gray-600 text-sm">{new Date(booking.date).toLocaleDateString()}</p>
                    <p className="text-gray-600 text-sm">Guests: {booking.guestCount}</p>
                    {booking.isOffline && (
                      <span className="inline-block px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full mt-1">
                        Offline Booking
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="text-right">
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        PENDING
                      </span>
                      <p className="text-gray-900 font-semibold mt-2">₹{booking.totalPrice}</p>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleAcceptBooking(booking.id)}
                        className="p-2 bg-green-100 text-green-600 rounded hover:bg-green-200"
                        title="Accept Booking"
                      >
                        <CheckCircle className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleRejectBooking(booking.id)}
                        className="p-2 bg-red-100 text-red-600 rounded hover:bg-red-200"
                        title="Reject Booking"
                      >
                        <XCircle className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {bookings.filter(b => b.status === 'PENDING').length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No pending bookings found.
              </div>
            )}
          </div>
        </div>

        {/* Accepted Bookings */}
        <div className="card">
          <h3 className="text-xl font-semibold text-gray-900 mb-6">Accepted Bookings ({bookings.filter(b => b.status === 'CONFIRMED').length})</h3>
          <div className="space-y-4">
            {bookings.filter(b => b.status === 'CONFIRMED').map((booking) => (
              <div key={booking.id} className="border border-green-200 bg-green-50 rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{booking.event?.type || 'Event'}</h4>
                    <p className="text-gray-600 text-sm">{booking.customerName || 'Customer'}</p>
                    <p className="text-gray-600 text-sm">{new Date(booking.date).toLocaleDateString()}</p>
                    <p className="text-gray-600 text-sm">Guests: {booking.guestCount}</p>
                    {booking.isOffline && (
                      <span className="inline-block px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full mt-1">
                        Offline Booking
                      </span>
                    )}
                  </div>
                  <div className="text-right">
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      CONFIRMED
                    </span>
                    <p className="text-gray-900 font-semibold mt-2">₹{booking.totalPrice}</p>
                  </div>
                </div>
              </div>
            ))}
            {bookings.filter(b => b.status === 'CONFIRMED').length === 0 && (
              <div className="text-center py-8 text-gray-500">
                No accepted bookings found.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Offline Booking Modal */}
      {showOfflineBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Add Offline Booking</h3>
            <form onSubmit={handleOfflineBooking} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Customer Name</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="Enter customer name"
                  value={offlineBookingForm.customerName}
                  onChange={(e) => setOfflineBookingForm({...offlineBookingForm, customerName: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                <input 
                  type="tel" 
                  className="input-field" 
                  placeholder="Enter phone number"
                  value={offlineBookingForm.phone}
                  onChange={(e) => setOfflineBookingForm({...offlineBookingForm, phone: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Event Type</label>
                <select 
                  className="input-field"
                  value={offlineBookingForm.eventType}
                  onChange={(e) => setOfflineBookingForm({...offlineBookingForm, eventType: e.target.value})}
                  required
                >
                  <option value="">Select event type</option>
                  <option value="Wedding">Wedding</option>
                  <option value="Birthday">Birthday</option>
                  <option value="Corporate">Corporate</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
                <input 
                  type="date" 
                  className="input-field"
                  value={offlineBookingForm.date}
                  onChange={(e) => setOfflineBookingForm({...offlineBookingForm, date: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Number of Guests</label>
                <input 
                  type="number" 
                  className="input-field" 
                  placeholder="Enter guest count"
                  value={offlineBookingForm.guestCount}
                  onChange={(e) => setOfflineBookingForm({...offlineBookingForm, guestCount: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Total Price</label>
                <input 
                  type="number" 
                  className="input-field" 
                  placeholder="Enter total price"
                  value={offlineBookingForm.totalPrice}
                  onChange={(e) => setOfflineBookingForm({...offlineBookingForm, totalPrice: e.target.value})}
                  required
                />
              </div>
              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setShowOfflineBooking(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 btn-primary"
                >
                  Add Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
