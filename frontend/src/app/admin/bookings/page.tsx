'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Calendar, Users, DollarSign, Search, Filter, ArrowLeft, CheckCircle, XCircle, Clock, MapPin, Phone, Mail } from 'lucide-react'

export default function AdminBookings() {
  const [user, setUser] = useState(null)
  const [bookings, setBookings] = useState([])
  const [branches, setBranches] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [branchFilter, setBranchFilter] = useState('ALL')
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const userData = localStorage.getItem('user')
    const token = localStorage.getItem('token')
    
    if (!userData || !token) {
      router.push('/login')
      return
    }
    
    const parsedUser = JSON.parse(userData)
    if (parsedUser.role !== 'SUPER_ADMIN') {
      router.push('/dashboard')
      return
    }
    
    setUser(parsedUser)
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token')
      
      const [bookingsRes, branchesRes] = await Promise.all([
        fetch('http://localhost:4000/api/bookings', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch('http://localhost:4000/api/branches', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ])

      const bookingsData = await bookingsRes.json()
      const branchesData = await branchesRes.json()

      setBookings(bookingsData)
      setBranches(branchesData)
    } catch (error) {
      console.error('Failed to fetch data')
    } finally {
      setLoading(false)
    }
  }

  const getBranchName = (branchId) => {
    const branch = branches.find(b => b.id === branchId)
    return branch ? branch.name : 'Unknown Branch'
  }

  const getBranchArea = (branchId) => {
    const branch = branches.find(b => b.id === branchId)
    return branch ? branch.area : 'Unknown Area'
  }

  const handleStatusUpdate = async (bookingId, newStatus) => {
    try {
      const token = localStorage.getItem('token')
      
      const response = await fetch(`http://localhost:4000/api/bookings/${bookingId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      })

      if (response.ok) {
        const data = await response.json()
        fetchData() // Refresh bookings
      } else {
        const errorData = await response.json()
        alert(`Failed to update booking: ${errorData.error || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Failed to update booking status:', error)
      alert('Network error. Please try again.')
    }
  }

  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = 
      booking.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.event?.type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getBranchName(booking.branchId).toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'ALL' || booking.status === statusFilter
    const matchesBranch = branchFilter === 'ALL' || booking.branchId === branchFilter
    
    return matchesSearch && matchesStatus && matchesBranch
  })

  const stats = {
    total: bookings.length,
    pending: bookings.filter(b => b.status === 'PENDING').length,
    confirmed: bookings.filter(b => b.status === 'CONFIRMED').length,
    cancelled: bookings.filter(b => b.status === 'CANCELLED').length,
    totalRevenue: bookings.filter(b => b.status === 'CONFIRMED').reduce((sum, b) => sum + (b.totalPrice || 0), 0)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 border-t-transparent"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => router.push('/admin')}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Back to Dashboard</span>
              </button>
              <h1 className="text-2xl font-bold text-gray-900">All Bookings</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Super Admin: {user.name}</span>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-6 mb-6 sm:mb-8">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white text-xs sm:text-sm font-medium">Total Bookings</p>
                <p className="text-lg sm:text-2xl font-bold text-white responsive-text-lg sm:responsive-text-2xl">{stats.total}</p>
              </div>
              <Calendar className="w-6 h-6 sm:w-8 sm:h-8 text-amber-400" />
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white text-xs sm:text-sm font-medium">Pending</p>
                <p className="text-lg sm:text-2xl font-bold text-amber-400 responsive-text-lg sm:responsive-text-2xl">{stats.pending}</p>
              </div>
              <Clock className="w-6 h-6 sm:w-8 sm:h-8 text-amber-400" />
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white text-xs sm:text-sm font-medium">Confirmed</p>
                <p className="text-lg sm:text-2xl font-bold text-green-400 responsive-text-lg sm:responsive-text-2xl">{stats.confirmed}</p>
              </div>
              <CheckCircle className="w-6 h-6 sm:w-8 sm:h-8 text-green-400" />
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white text-xs sm:text-sm font-medium">Cancelled</p>
                <p className="text-lg sm:text-2xl font-bold text-red-400 responsive-text-lg sm:responsive-text-2xl">{stats.cancelled}</p>
              </div>
              <XCircle className="w-6 h-6 sm:w-8 sm:h-8 text-red-400" />
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white text-xs sm:text-sm font-medium">Total Revenue</p>
                <p className="text-lg sm:text-2xl font-bold text-amber-400 responsive-text-lg sm:responsive-text-2xl">₹{stats.totalRevenue.toLocaleString()}</p>
              </div>
              <DollarSign className="w-6 h-6 sm:w-8 sm:h-8 text-amber-400" />
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="card mb-6 sm:mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 sm:w-5 sm:h-5 sm:top-3 text-purple-300" />
                <input
                  type="text"
                  placeholder="Search by customer name, event type, or branch..."
                  className="w-full pl-8 sm:pl-10 pr-3 sm:pr-4 py-2 sm:py-3 bg-purple-800/80 backdrop-blur-sm border-2 border-purple-600 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-white placeholder-purple-300 font-medium transition-all duration-300 text-sm"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <select
                className="px-3 sm:px-4 py-2 sm:py-3 bg-purple-800/80 backdrop-blur-sm border-2 border-purple-600 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-white font-medium transition-all duration-300 text-sm"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL" className="bg-purple-900 text-white text-sm">All Status</option>
                <option value="PENDING" className="bg-purple-900 text-white text-sm">Pending</option>
                <option value="CONFIRMED" className="bg-purple-900 text-white text-sm">Confirmed</option>
                <option value="CANCELLED" className="bg-purple-900 text-white text-sm">Cancelled</option>
                <option value="COMPLETED" className="bg-purple-900 text-white text-sm">Completed</option>
              </select>
              <select
                className="px-3 sm:px-4 py-2 sm:py-3 bg-purple-800/80 backdrop-blur-sm border-2 border-purple-600 rounded-xl focus:outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-500/20 text-white font-medium transition-all duration-300 text-sm"
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
              >
                <option value="ALL" className="bg-purple-900 text-white text-sm">All Branches</option>
                {branches.map(branch => (
                  <option key={branch.id} value={branch.id} className="bg-purple-900 text-white text-sm">{branch.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Bookings Table */}
        <div className="card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-purple-700">
              <thead className="bg-purple-800/80">
                <tr>
                  <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                    Customer
                  </th>
                  <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                    Event
                  </th>
                  <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                    Branch
                  </th>
                  <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-white uppercase tracking-wider hidden sm:table-cell">
                    Guests
                  </th>
                  <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-white uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-purple-900/40 divide-y divide-purple-700">
                {filteredBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-purple-800/60 transition-colors">
                    <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-white responsive-text-sm">{booking.customerName || 'N/A'}</div>
                        <div className="text-xs sm:text-sm text-purple-200 responsive-text-xs sm:responsive-text-sm">{booking.customerPhone || 'N/A'}</div>
                        <div className="text-xs sm:text-sm text-purple-200 responsive-text-xs sm:responsive-text-sm hidden sm:block">{booking.customerEmail || 'N/A'}</div>
                      </div>
                    </td>
                    <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-white responsive-text-sm">{booking.event?.type || 'N/A'}</div>
                      {booking.isOffline && (
                        <span className="inline-block px-2 py-1 bg-amber-500/80 text-white text-xs rounded-full mt-1 font-medium">
                          Offline
                        </span>
                      )}
                    </td>
                    <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-white responsive-text-sm">{getBranchName(booking.branchId)}</div>
                      <div className="text-xs sm:text-sm text-purple-200 responsive-text-xs sm:responsive-text-sm">{getBranchArea(booking.branchId)}</div>
                    </td>
                    <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap text-sm font-medium text-white responsive-text-sm">
                      {new Date(booking.date).toLocaleDateString()}
                    </td>
                    <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap text-sm font-medium text-white responsive-text-sm hidden sm:table-cell">
                      {booking.guestCount || 0}
                    </td>
                    <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap text-sm font-medium text-white responsive-text-sm">
                      ₹{booking.totalPrice?.toLocaleString() || 0}
                    </td>
                    <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        booking.status === 'CONFIRMED' ? 'bg-green-500/80 text-white' :
                        booking.status === 'PENDING' ? 'bg-amber-500/80 text-white' :
                        booking.status === 'CANCELLED' ? 'bg-red-500/80 text-white' :
                        booking.status === 'COMPLETED' ? 'bg-blue-500/80 text-white' :
                        'bg-gray-500/80 text-white'
                      }`}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-3 sm:px-6 py-3 sm:py-4 whitespace-nowrap text-sm font-medium">
                      {booking.status === 'PENDING' && (
                        <div className="flex space-x-1 sm:space-x-2">
                          <button
                            onClick={() => handleStatusUpdate(booking.id, 'CONFIRMED')}
                            className="text-green-400 hover:text-green-300 p-1 sm:p-2"
                            title="Confirm Booking"
                          >
                            <CheckCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(booking.id, 'CANCELLED')}
                            className="text-red-400 hover:text-red-300 p-1 sm:p-2"
                            title="Cancel Booking"
                          >
                            <XCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredBookings.length === 0 && (
              <div className="text-center py-6 sm:py-8 text-purple-200">
                <p className="text-sm sm:text-base responsive-text-sm sm:responsive-text-base">No bookings found matching your criteria.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
