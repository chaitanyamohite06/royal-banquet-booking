'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { BarChart3, Users, Calendar, DollarSign, TrendingUp, LogOut, Settings, Bell, Plus, Edit, Trash2, MapPin, Phone, Mail, User as UserIcon, Filter, Image as ImageIcon } from 'lucide-react'
import SmartLogo from '../../components/SmartLogo'

export default function AdminDashboard() {
  const [user, setUser] = useState(null)
  const [stats, setStats] = useState({
    totalBookings: 0,
    totalRevenue: 0,
    totalBranches: 0,
    totalUsers: 0,
    monthlyRevenue: []
  })
  const [bookings, setBookings] = useState([])
  const [branches, setBranches] = useState([])
  const [users, setUsers] = useState([])
  const [editingBranch, setEditingBranch] = useState(null)
  const [editForm, setEditForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    capacity: 0,
    pricePerDay: 0
  })
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: ''
  })
  const [filteredBookings, setFilteredBookings] = useState([])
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
    fetchDashboardData()
  }, [])

  useEffect(() => {
    filterBookingsByDateRange()
  }, [bookings, dateRange])

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token')
      
      const [bookingsRes, branchesRes, usersRes] = await Promise.all([
        fetch('http://localhost:4000/api/bookings', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch('http://localhost:4000/api/branches', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch('http://localhost:4000/api/users', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ])

      const bookingsData = await bookingsRes.json()
      const branchesData = await branchesRes.json()
      const usersData = await usersRes.json()

      setBookings(bookingsData)
      setBranches(branchesData)
      setUsers(usersData)
      setFilteredBookings(bookingsData)
      
      // Initialize stats with all data
      const confirmedBookings = bookingsData.filter(booking => booking.status === 'CONFIRMED')
      const totalRevenue = confirmedBookings.reduce((sum, booking) => sum + booking.totalPrice, 0)
      
      setStats({
        totalBookings: bookingsData.length,
        totalRevenue,
        totalBranches: branchesData.length,
        totalUsers: usersData.length,
        monthlyRevenue: calculateMonthlyRevenue(confirmedBookings)
      })
    } catch (error) {
      console.error('Failed to fetch dashboard data')
    }
  }

  const filterBookingsByDateRange = () => {
    if (!dateRange.startDate || !dateRange.endDate) {
      setFilteredBookings(bookings)
      return
    }

    const filtered = bookings.filter(booking => {
      const bookingDate = new Date(booking.date)
      const start = new Date(dateRange.startDate)
      const end = new Date(dateRange.endDate)
      return bookingDate >= start && bookingDate <= end
    })

    setFilteredBookings(filtered)
    
    // Update stats based on filtered data
    const confirmedFilteredBookings = filtered.filter(booking => booking.status === 'CONFIRMED')
    const totalRevenue = confirmedFilteredBookings.reduce((sum, booking) => sum + booking.totalPrice, 0)
    
    setStats(prev => ({
      ...prev,
      totalBookings: filtered.length,
      totalRevenue,
      monthlyRevenue: calculateMonthlyRevenue(confirmedFilteredBookings)
    }))
  }

  const handleDateRangeChange = (field, value) => {
    setDateRange(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const clearDateFilter = () => {
    setDateRange({
      startDate: '',
      endDate: ''
    })
  }

  const handleEditBranch = (branch) => {
    setEditingBranch(branch.id)
    setEditForm({
      name: branch.name,
      phone: branch.phone,
      email: branch.email,
      address: branch.address,
      capacity: branch.capacity,
      pricePerDay: branch.pricePerDay
    })
  }

  const handleSaveBranch = async (branchId) => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`http://localhost:4000/api/branches/${branchId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(editForm)
      })

      if (response.ok) {
        setEditingBranch(null)
        fetchDashboardData() // Refresh data
      }
    } catch (error) {
      console.error('Failed to update branch')
    }
  }

  const handleCancelEdit = () => {
    setEditingBranch(null)
    setEditForm({
      name: '',
      phone: '',
      email: '',
      address: '',
      capacity: 0,
      pricePerDay: 0
    })
  }

  const calculateMonthlyRevenue = (bookings) => {
    const revenue = {}
    bookings.forEach(booking => {
      const month = new Date(booking.date).toLocaleString('default', { month: 'short', year: 'numeric' })
      revenue[month] = (revenue[month] || 0) + booking.totalPrice
    })
    return Object.entries(revenue).slice(-6).map(([month, amount]) => ({ month, amount }))
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push('/')
  }

  if (!user) return <div className="flex justify-center items-center min-h-screen">Loading...</div>

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="nav-royal sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <SmartLogo />
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-300">Super Admin: {user.name}</span>
              <button 
                onClick={handleLogout}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        {/* Welcome Section */}
        <div className="mb-6 sm:mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-white responsive-text-2xl sm:responsive-text-3xl">Admin Dashboard</h2>
          <p className="text-purple-200 mt-2 responsive-text-sm">Manage your entire banquet hall business</p>
        </div>

        {/* Date Range Filter */}
        <div className="card mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 space-y-2 sm:space-y-0">
            <h3 className="text-base sm:text-lg font-semibold text-white flex items-center responsive-text-base sm:responsive-text-lg">
              <Filter className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
              Filter by Date Range
            </h3>
            {(dateRange.startDate || dateRange.endDate) && (
              <button
                onClick={clearDateFilter}
                className="text-xs sm:text-sm text-purple-200 hover:text-white underline"
              >
                Clear Filter
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <div>
              <label className="block text-xs sm:text-sm font-medium text-purple-200 mb-2">Start Date</label>
              <input
                type="date"
                value={dateRange.startDate}
                onChange={(e) => handleDateRangeChange('startDate', e.target.value)}
                className="input-field text-sm"
              />
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-medium text-purple-200 mb-2">End Date</label>
              <input
                type="date"
                value={dateRange.endDate}
                onChange={(e) => handleDateRangeChange('endDate', e.target.value)}
                className="input-field text-sm"
              />
            </div>
            <div className="flex items-end">
              <div className="text-xs sm:text-sm text-purple-200">
                {dateRange.startDate && dateRange.endDate ? (
                  <p className="font-medium text-amber-400">
                    <span className="hidden sm:inline">Showing: </span>
                    <span className="block sm:inline">{new Date(dateRange.startDate).toLocaleDateString()} - {new Date(dateRange.endDate).toLocaleDateString()}</span>
                  </p>
                ) : (
                  <p className="text-purple-300">Select date range to filter data</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-200 text-xs sm:text-sm font-medium">Total Bookings</p>
                <p className="text-xl sm:text-2xl font-bold text-white responsive-text-xl sm:responsive-text-2xl">{stats.totalBookings}</p>
                <p className="text-green-400 text-xs sm:text-sm">+12% from last month</p>
              </div>
              <Calendar className="w-6 h-6 sm:w-8 sm:h-8 text-purple-400" />
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-200 text-xs sm:text-sm font-medium">Total Revenue</p>
                <p className="text-xl sm:text-2xl font-bold text-white responsive-text-xl sm:responsive-text-2xl">₹{stats.totalRevenue.toLocaleString()}</p>
                <p className="text-green-400 text-xs sm:text-sm">+8% from last month</p>
              </div>
              <DollarSign className="w-6 h-6 sm:w-8 sm:h-8 text-green-400" />
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-200 text-xs sm:text-sm font-medium">Total Branches</p>
                <p className="text-xl sm:text-2xl font-bold text-white responsive-text-xl sm:responsive-text-2xl">{stats.totalBranches}</p>
                <p className="text-blue-400 text-xs sm:text-sm">All active</p>
              </div>
              <BarChart3 className="w-6 h-6 sm:w-8 sm:h-8 text-blue-400" />
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-200 text-xs sm:text-sm font-medium">Total Users</p>
                <p className="text-xl sm:text-2xl font-bold text-white responsive-text-xl sm:responsive-text-2xl">{stats.totalUsers}</p>
                <p className="text-purple-400 text-xs sm:text-sm">+15 new this month</p>
              </div>
              <Users className="w-6 h-6 sm:w-8 sm:h-8 text-purple-400" />
            </div>
          </div>
        </div>

        {/* Recent Bookings */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 mb-6 sm:mb-8">
          <div className="card">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 sm:mb-6 space-y-2 sm:space-y-0">
              <h3 className="text-lg sm:text-xl font-semibold text-white responsive-text-lg sm:responsive-text-xl">
                {dateRange.startDate && dateRange.endDate ? 'Filtered Bookings' : 'Recent Bookings'}
              </h3>
              <a href="/admin/bookings" className="text-purple-200 hover:text-amber-400 text-xs sm:text-sm">View All</a>
            </div>
            <div className="space-y-3 sm:space-y-4">
              {filteredBookings.slice(0, 3).map((booking) => (
                <div key={booking.id} className="border border-purple-700 rounded-lg p-3 sm:p-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-start space-y-2 sm:space-y-0">
                    <div className="flex-1">
                      <h4 className="font-semibold text-white text-sm sm:text-base responsive-text-sm sm:responsive-text-base">{booking.event?.type || 'Event'}</h4>
                      <p className="text-purple-200 text-xs sm:text-sm responsive-text-xs sm:responsive-text-sm">{booking.branch?.name}</p>
                      <p className="text-purple-200 text-xs sm:text-sm responsive-text-xs sm:responsive-text-sm">{new Date(booking.date).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        booking.status === 'CONFIRMED' ? 'bg-green-500/80 text-white' :
                        booking.status === 'PENDING' ? 'bg-amber-500/80 text-white' :
                        'bg-gray-500/80 text-white'
                      }`}>
                        {booking.status}
                      </span>
                      <p className="text-white font-semibold mt-1 sm:mt-2 text-sm sm:text-base responsive-text-sm sm:responsive-text-base">₹{booking.totalPrice}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Branch Performance */}
          <div className="card">
            <div className="mb-6">
              <h3 className="text-lg sm:text-xl font-semibold text-white responsive-text-lg sm:responsive-text-xl">
                {dateRange.startDate && dateRange.endDate ? 'Branch Performance (Filtered)' : 'Branch Performance'}
              </h3>
            </div>
            <div className="max-h-96 overflow-y-auto space-y-3 sm:space-y-4 pr-2">
              {branches.map((branch) => {
                const branchBookings = filteredBookings.filter(b => b.branchId === branch.id)
                const confirmedBranchBookings = branchBookings.filter(b => b.status === 'CONFIRMED')
                const branchRevenue = confirmedBranchBookings.reduce((sum, b) => sum + b.totalPrice, 0)
                
                return (
                  <div key={branch.id} className="border border-purple-700 rounded-lg p-3 sm:p-4">
                    {editingBranch === branch.id ? (
                      <div className="space-y-3 sm:space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                          <div>
                            <label className="block text-xs sm:text-sm font-medium text-purple-200 mb-1 sm:mb-2">Branch Name</label>
                            <input
                              type="text"
                              className="w-full px-2 sm:px-3 py-1 sm:py-2 border border-purple-600 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                              value={editForm.name}
                              onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                            />
                          </div>
                          <div>
                            <label className="block text-xs sm:text-sm font-medium text-purple-200 mb-1 sm:mb-2">Phone</label>
                            <input
                              type="tel"
                              className="w-full px-2 sm:px-3 py-1 sm:py-2 border border-purple-600 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                              value={editForm.phone}
                              onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                            />
                          </div>
                          <div>
                            <label className="block text-xs sm:text-sm font-medium text-purple-200 mb-1 sm:mb-2">Email</label>
                            <input
                              type="email"
                              className="w-full px-2 sm:px-3 py-1 sm:py-2 border border-purple-600 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                              value={editForm.email}
                              onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                            />
                          </div>
                          <div>
                            <label className="block text-xs sm:text-sm font-medium text-purple-200 mb-1 sm:mb-2">Address</label>
                            <input
                              type="text"
                              className="w-full px-2 sm:px-3 py-1 sm:py-2 border border-purple-600 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                              value={editForm.address}
                              onChange={(e) => setEditForm({...editForm, address: e.target.value})}
                            />
                          </div>
                          <div>
                            <label className="block text-xs sm:text-sm font-medium text-purple-200 mb-1 sm:mb-2">Capacity</label>
                            <input
                              type="number"
                              className="w-full px-2 sm:px-3 py-1 sm:py-2 border border-purple-600 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                              value={editForm.capacity}
                              onChange={(e) => setEditForm({...editForm, capacity: parseInt(e.target.value)})}
                            />
                          </div>
                          <div>
                            <label className="block text-xs sm:text-sm font-medium text-purple-200 mb-1 sm:mb-2">Price/Day</label>
                            <input
                              type="number"
                              className="w-full px-2 sm:px-3 py-1 sm:py-2 border border-purple-600 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                              value={editForm.pricePerDay}
                              onChange={(e) => setEditForm({...editForm, pricePerDay: parseInt(e.target.value)})}
                            />
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleSaveBranch(branch.id)}
                            className="px-3 sm:px-4 py-1 sm:py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-xs sm:text-sm"
                          >
                            Save
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            className="px-3 sm:px-4 py-1 sm:py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 text-xs sm:text-sm"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-2 sm:space-y-0">
                        <div className="flex-1">
                          <h4 className="font-semibold text-white text-sm sm:text-base responsive-text-sm sm:responsive-text-base">{branch.name}</h4>
                          <div className="flex flex-col sm:flex-row sm:items-center space-x-0 sm:space-x-4 text-xs sm:text-sm text-purple-200 responsive-text-xs sm:responsive-text-sm">
                            <span className="flex items-center">
                              <MapPin className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                              {branch.area}
                            </span>
                            <span className="flex items-center">
                              <Phone className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                              {branch.phone}
                            </span>
                            <span className="flex items-center">
                              <Mail className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                              {branch.email}
                            </span>
                          </div>
                          <div className="flex flex-col sm:flex-row sm:items-center space-x-0 sm:space-x-4 text-xs sm:text-sm text-purple-200 responsive-text-xs sm:responsive-text-sm mt-1 sm:mt-1">
                            <span className="flex items-center">
                              <UserIcon className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                              {branch.capacity} guests
                            </span>
                            <span className="flex items-center">
                              <DollarSign className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                              ₹{branch.pricePerDay}/day
                            </span>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <div className="text-right">
                            <p className="text-white font-semibold text-sm sm:text-base responsive-text-sm sm:responsive-text-base">₹{branchRevenue.toLocaleString()}</p>
                            <p className="text-purple-200 text-xs sm:text-sm responsive-text-xs sm:responsive-text-sm">{confirmedBranchBookings.length} confirmed bookings</p>
                          </div>
                          <button
                            onClick={() => handleEditBranch(branch)}
                            className="p-1 sm:p-2 text-purple-200 hover:text-amber-400 hover:bg-purple-800 rounded-md transition-colors"
                            title="Edit Branch"
                          >
                            <Edit className="w-3 h-3 sm:w-4 sm:h-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <a href="/admin/bookings" className="card hover:shadow-2xl transform hover:scale-105 transition-all duration-300 cursor-pointer">
            <div className="text-center">
              <Calendar className="w-8 h-8 sm:w-12 sm:h-12 text-purple-400 mx-auto mb-3 sm:mb-4" />
              <h4 className="text-base sm:text-lg font-semibold text-white responsive-text-base sm:responsive-text-lg">View Bookings</h4>
              <p className="text-purple-200 text-xs sm:text-sm responsive-text-xs sm:responsive-text-sm mt-2">Manage all bookings</p>
            </div>
          </a>
          <a href="/admin/branches" className="card hover:shadow-2xl transform hover:scale-105 transition-all duration-300 cursor-pointer">
            <div className="text-center">
              <BarChart3 className="w-8 h-8 sm:w-12 sm:h-12 text-blue-400 mx-auto mb-3 sm:mb-4" />
              <h4 className="text-base sm:text-lg font-semibold text-white responsive-text-base sm:responsive-text-lg">Manage Branches</h4>
              <p className="text-purple-200 text-xs sm:text-sm responsive-text-xs sm:responsive-text-sm mt-2">Add, edit, delete venues</p>
            </div>
          </a>
          <a href="/admin/users" className="card hover:shadow-2xl transform hover:scale-105 transition-all duration-300 cursor-pointer">
            <div className="text-center">
              <Users className="w-8 h-8 sm:w-12 sm:h-12 text-green-400 mx-auto mb-3 sm:mb-4" />
              <h4 className="text-base sm:text-lg font-semibold text-white responsive-text-base sm:responsive-text-lg">Manage Users</h4>
              <p className="text-purple-200 text-xs sm:text-sm responsive-text-xs sm:responsive-text-sm mt-2">Add, edit, delete users</p>
            </div>
          </a>
          <a href="/admin/gallery" className="card hover:shadow-2xl transform hover:scale-105 transition-all duration-300 cursor-pointer">
            <div className="text-center">
              <ImageIcon className="w-8 h-8 sm:w-12 sm:h-12 text-amber-400 mx-auto mb-3 sm:mb-4" />
              <h4 className="text-base sm:text-lg font-semibold text-white responsive-text-base sm:responsive-text-lg">Image Gallery</h4>
              <p className="text-purple-200 text-xs sm:text-sm responsive-text-xs sm:responsive-text-sm mt-2">Manage celebration photos</p>
            </div>
          </a>
          <a href="/branches" className="card hover:shadow-2xl transform hover:scale-105 transition-all duration-300 cursor-pointer">
            <div className="text-center">
              <BarChart3 className="w-8 h-8 sm:w-12 sm:h-12 text-pink-400 mx-auto mb-3 sm:mb-4" />
              <h4 className="text-base sm:text-lg font-semibold text-white responsive-text-base sm:responsive-text-lg">View Branches</h4>
              <p className="text-purple-200 text-xs sm:text-sm responsive-text-xs sm:responsive-text-sm mt-2">See all venues</p>
            </div>
          </a>
        </div>
      </div>
    </div>
  )
}
