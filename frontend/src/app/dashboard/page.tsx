'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Calendar, MapPin, Users, DollarSign, Star, LogOut } from 'lucide-react'
import SmartLogo from '../../components/SmartLogo'

export default function Dashboard() {
  const [user, setUser] = useState(null)
  const [bookings, setBookings] = useState([])
  const [branches, setBranches] = useState([])
  const [showBookingDetails, setShowBookingDetails] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const userData = localStorage.getItem('user')
    const token = localStorage.getItem('token')
    
    if (!userData || !token) {
      router.push('/login')
      return
    }
    
    setUser(JSON.parse(userData))
    fetchBookings()
    fetchBranches()
  }, [])

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:4000/api/bookings', {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await response.json()
      setBookings(data)
    } catch (error) {
      console.error('Failed to fetch bookings')
    }
  }

  const fetchBranches = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/branches')
      const data = await response.json()
      setBranches(data)
    } catch (error) {
      console.error('Failed to fetch branches')
    }
  }

  const getBranchImage = (branchId) => {
    // Map database UUIDs to image numbers - Royal Hinjawadi gets branch10.jpg
    const branchImageMap = {
      'cmn6hx6750000n8imqocg1en0': 'branch1',  // Royal Koregaon Park
      'cmn6hx67o0004n8imnfwbdc6l': 'branch2',  // Royal Kalyani Nagar
      'cmn6hx67t000cn8imw4p7iplb': 'branch3',  // Royal Viman Nagar
      'cmn6hx67v000gn8im5zp9f6af': 'branch4',  // Royal Magarpatta
      'cmn6hx67q0008n8im6l5ropwf': 'branch5',  // Royal Wakad
      'cmn6hx67w000kn8im1fqz0zry': 'branch10', // Royal Hinjawadi - Using branch10.jpg
      'cmn6hx67y000on8imka5u6n94': 'branch7',  // Royal Pimpri
      'cmn6hx682000wn8imwt0l67yd': 'branch8',  // Royal Chinchwad
      'cmn6hx681000sn8imtixx8lug': 'branch9',  // Royal Kothrud
      'cmn6hx6840010n8imdujskzw': 'branch6'   // Royal Camp
    }
    
    const imageName = branchImageMap[branchId] || 'branch1'
    return `/branches/${imageName}.jpg`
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
              <a href="/branches" className="nav-link">Venues</a>
              <a href="/branches" className="nav-link">Book Now</a>
              <a href="/contact" className="nav-link">Contact Us</a>
              <a href="/about" className="nav-link">About Us</a>
              <button 
                onClick={handleLogout}
                className="p-2 text-gray-300 hover:text-amber-400 transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-4xl font-bold text-white mb-4">Welcome back, {user.name}!</h2>
          <p className="text-gray-300 text-lg">Manage your bookings and explore our venues</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div 
            onClick={() => setShowBookingDetails(!showBookingDetails)}
            className="feature-card cursor-pointer hover:shadow-2xl transform hover:scale-105 transition-all duration-300"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-300 text-sm">Total Bookings</p>
                <p className="text-3xl font-bold text-white">{bookings.length}</p>
                <p className="text-xs text-amber-400 mt-1">Click to view details</p>
              </div>
              <Calendar className="w-10 h-10 text-amber-400" />
            </div>
          </div>
          <div className="feature-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-300 text-sm">Venues</p>
                <p className="text-3xl font-bold text-white">10</p>
              </div>
              <MapPin className="w-10 h-10 text-pink-400" />
            </div>
          </div>
        </div>

        {/* Booking Details Modal */}
        {showBookingDetails && (
          <div className="feature-card mb-8">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-white">Your Booking Details</h3>
              <button 
                onClick={() => setShowBookingDetails(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                ✕
              </button>
            </div>
            {bookings.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-400">No bookings found. Book your first event!</p>
                <a href="/booking" className="btn-primary inline-block mt-4">Book Now</a>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.map((booking) => (
                  <div key={booking.id} className="border border-gray-600 rounded-xl p-4 bg-gray-800/50 backdrop-blur-sm">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-semibold text-white">{booking.event?.type || 'Event'}</h4>
                        <p className="text-gray-300 text-sm">{booking.branch?.name || 'Venue'}</p>
                        <p className="text-gray-300 text-sm">{new Date(booking.date).toLocaleDateString('en-US', { 
                          weekday: 'long', 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}</p>
                        <p className="text-gray-300 text-sm">Guests: {booking.guestCount}</p>
                      </div>
                      <div className="text-right">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          booking.status === 'CONFIRMED' ? 'bg-green-600/30 text-green-300 border border-green-500/50' :
                          booking.status === 'PENDING' ? 'bg-yellow-600/30 text-yellow-300 border border-yellow-500/50' :
                          'bg-gray-600/30 text-gray-300 border border-gray-500/50'
                        }`}>
                          {booking.status}
                        </span>
                        <p className="text-white font-semibold mt-2">₹{booking.totalPrice?.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Recent Bookings */}
        <div className="feature-card mb-8">
          <h3 className="text-2xl font-bold text-white mb-6">Recent Bookings</h3>
          <div className="space-y-4">
            {bookings.slice(0, 3).map((booking) => (
              <div key={booking.id} className="border border-gray-600 rounded-xl p-4 bg-gray-800/50 backdrop-blur-sm">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-semibold text-white">{booking.event?.type || 'Event'}</h4>
                    <p className="text-gray-300 text-sm">{booking.branch?.name}</p>
                    <p className="text-gray-300 text-sm">{new Date(booking.date).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      booking.status === 'CONFIRMED' ? 'bg-green-600/30 text-green-300 border border-green-500/50' :
                      booking.status === 'PENDING' ? 'bg-yellow-600/30 text-yellow-300 border border-yellow-500/50' :
                      'bg-gray-600/30 text-gray-300 border border-gray-500/50'
                    }`}>
                      {booking.status}
                    </span>
                    <p className="text-white font-semibold mt-2">₹{booking.totalPrice}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Premium Venues */}
        <div className="mt-12">
          <h3 className="text-3xl font-bold text-white mb-8">Our Premium Venues</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {branches.slice(0, 6).map(branch => (
              <div key={branch.id} className="feature-card hover:shadow-2xl transform hover:scale-105 transition-all duration-300">
                <div className="w-full h-48 rounded-xl mb-6 overflow-hidden">
                  <img 
                    src={getBranchImage(branch.id)} 
                    alt={branch.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      console.log(`Failed to load image for branch ${branch.id}`)
                    }}
                  />
                </div>
                <h4 className="text-2xl font-bold text-white mb-3">{branch.name}</h4>
                <p className="text-gray-300 mb-4">{branch.area} • {branch.capacity} guests</p>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-amber-400 font-bold text-lg">₹{branch.pricePerDay?.toLocaleString()}/day</span>
                  <div className="flex items-center text-amber-400">
                    <Star className="w-5 h-5 mr-1" />
                    <span>4.8</span>
                  </div>
                </div>
                <a href={`/branches/${branch.id}`} className="btn-primary w-full">View Details</a>
              </div>
            ))}
          </div>
        </div>

        {/* Celebration Gallery */}
        <div className="mt-12">
          <h3 className="text-3xl font-bold text-white mb-8">Celebration Gallery</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Wedding Celebration */}
            <div 
              onClick={() => router.push('/gallery?category=weddings')}
              className="feature-card overflow-hidden hover:shadow-2xl transform hover:scale-105 transition-all duration-300 cursor-pointer"
            >
              <div className="w-full h-32 bg-gradient-to-r from-pink-600 to-rose-600 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-white font-semibold">Weddings</p>
                </div>
              </div>
              <div className="p-4">
                <p className="text-gray-300 text-sm">Make your special day unforgettable</p>
              </div>
            </div>

            {/* Birthday Celebration */}
            <div 
              onClick={() => router.push('/gallery?category=birthdays')}
              className="feature-card overflow-hidden hover:shadow-2xl transform hover:scale-105 transition-all duration-300 cursor-pointer"
            >
              <div className="w-full h-32 bg-gradient-to-r from-purple-600 to-indigo-600 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Calendar className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-white font-semibold">Birthdays</p>
                </div>
              </div>
              <div className="p-4">
                <p className="text-gray-300 text-sm">Celebrate in royal style</p>
              </div>
            </div>

            {/* Corporate Events */}
            <div 
              onClick={() => router.push('/gallery?category=corporate')}
              className="feature-card overflow-hidden hover:shadow-2xl transform hover:scale-105 transition-all duration-300 cursor-pointer"
            >
              <div className="w-full h-32 bg-gradient-to-r from-blue-600 to-cyan-600 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2">
                    <DollarSign className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-white font-semibold">Corporate</p>
                </div>
              </div>
              <div className="p-4">
                <p className="text-gray-300 text-sm">Professional events & conferences</p>
              </div>
            </div>

            {/* Anniversary */}
            <div 
              onClick={() => router.push('/gallery?category=anniversary')}
              className="feature-card overflow-hidden hover:shadow-2xl transform hover:scale-105 transition-all duration-300 cursor-pointer"
            >
              <div className="w-full h-32 bg-gradient-to-r from-amber-600 to-orange-600 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Star className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-white font-semibold">Anniversary</p>
                </div>
              </div>
              <div className="p-4">
                <p className="text-gray-300 text-sm">Celebrate your milestones</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
