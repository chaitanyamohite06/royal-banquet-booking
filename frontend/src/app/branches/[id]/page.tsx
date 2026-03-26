'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { MapPin, Phone, Users, Star, ArrowLeft } from 'lucide-react'
import SmartLogo from '../../../components/SmartLogo'
import SmartHomeLink from '../../../components/SmartHomeLink'
import AuthButton from '../../../components/AuthButton'

export default function BranchDetail() {
  const [branch, setBranch] = useState(null)
  const [bookings, setBookings] = useState([])
  const [selectedDate, setSelectedDate] = useState('')
  const [availableSlots, setAvailableSlots] = useState([])
  const [dateError, setDateError] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const params = useParams()
  const router = useRouter()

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

  // Get today's date at midnight to avoid timezone issues
  const getTodayDate = () => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return today.toISOString().split('T')[0]
  }

  // Validate that selected date is not in the past
  const validateDate = (dateString) => {
    const selected = new Date(dateString)
    const today = new Date(getTodayDate())
    today.setHours(0, 0, 0, 0)
    return selected >= today
  }

  useEffect(() => {
    fetchBranch()
    fetchBookings()
    checkAvailability()
  }, [params.id, selectedDate, branch?.id])

  const fetchBranch = async () => {
    try {
      const response = await fetch(`http://localhost:4000/api/branches/${params.id}`)
      const data = await response.json()
      setBranch(data)
    } catch (error) {
      console.error('Failed to fetch branch:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchBookings = async () => {
    try {
      const response = await fetch(`http://localhost:4000/api/bookings?branchId=${params.id}`)
      const data = await response.json()
      setBookings(data || [])
    } catch (error) {
      console.error('Failed to fetch bookings:', error)
    }
  }

  const checkAvailability = async () => {
    if (!selectedDate || !branch?.id) return
    
    try {
      const response = await fetch(`http://localhost:4000/api/bookings/availability?branchId=${branch.id}&date=${selectedDate}`)
      const data = await response.json()
      setAvailableSlots(data.availableSlots || [])
    } catch (error) {
      console.error('Failed to check availability:', error)
      setAvailableSlots([])
    }
  }

  const handleDateChange = (e) => {
    const newDate = e.target.value
    setSelectedDate(newDate)
    
    // Validate date
    if (!validateDate(newDate)) {
      setDateError('Cannot select past dates. Please choose today or a future date.')
      setAvailableSlots([])
    } else {
      setDateError('')
      checkAvailability()
    }
  }

  
  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 border-t-transparent"></div>
      </div>
    )
  }

  if (!branch) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-gray-600">Branch not found</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-2">
              <a href="/" className="flex items-center space-x-2">
                <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg"></div>
                <h1 className="text-2xl font-bold text-gray-900">Royal Banquet Halls</h1>
              </a>
            </div>
            <nav className="flex space-x-6">
              <SmartHomeLink className="text-gray-700 hover:text-purple-600">Home</SmartHomeLink>
              <a href="/branches" className="text-purple-600 font-medium">Branches</a>
              <a href="/booking" className="text-gray-700 hover:text-purple-600">Book Now</a>
              <AuthButton />
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Branches</span>
        </button>

        {/* Branch Header */}
        <div className="card mb-8">
          <div className="grid lg:grid-cols-2 gap-8">
            <div>
              <div className="w-full h-64 rounded-lg mb-6 overflow-hidden">
                <img 
                  src={getBranchImage(branch.id)} 
                  alt={branch.name}
                  className="w-full h-full object-cover"
                  onError={(e: any) => {
                    // Fallback to placeholder if image fails to load
                    e.target.src = '/placeholder-branch.jpg'
                  }}
                />
              </div>
              <div className="flex space-x-2">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                ))}
                <span className="text-gray-600 ml-2">(4.8/5.0)</span>
              </div>
            </div>

            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">{branch.name}</h2>

              <div className="space-y-3 mb-6">
                <div className="flex items-center text-gray-600">
                  <MapPin className="w-5 h-5 mr-3" />
                  {branch.address}, {branch.area}, Pune
                </div>
                <div className="flex items-center text-gray-600">
                  <Phone className="w-5 h-5 mr-3" />
                  {branch.phone}
                </div>
                <div className="flex items-center text-gray-600">
                  <Users className="w-5 h-5 mr-3" />
                  Capacity: {branch.capacity} guests
                </div>
              </div>

              <div className="text-3xl font-bold text-purple-600 mb-6">
                ₹{branch.pricePerDay ? branch.pricePerDay.toLocaleString() : 'N/A'} <span className="text-lg text-gray-600">/day</span>
              </div>

              <a href={`/booking?branch=${params.id}`} className="btn-primary block text-center">
                Book This Venue
              </a>
            </div>
          </div>
        </div>

        {/* Amenities */}
        <div className="card mb-8">
          <h3 className="text-2xl font-semibold text-gray-900 mb-6">Amenities & Features</h3>
          <div className="grid md:grid-cols-3 gap-4">
            {branch.amenities?.map((amenity, index) => (
              <div key={index} className="flex items-center space-x-3">
                <span className="w-5 h-5 text-green-600">✓</span>
                <span className="text-gray-700">{amenity}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Availability Checker */}
        <div className="card mb-8">
          <h3 className="text-2xl font-semibold text-gray-900 mb-6">Check Availability</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={handleDateChange}
                className="input-field"
                min={getTodayDate()}
                title="Select a date for booking"
              />
              {dateError && (
                <div className="text-red-500 text-sm mt-2">{dateError}</div>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Availability Status</label>
              {availableSlots.length > 0 ? (
                <div>
                  <p className="font-medium">✅ Available</p>
                </div>
              ) : (
                <div>
                  <p className="font-medium">❌ Not Available</p>
                  <p className="text-sm">This date is fully booked</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Bookings */}
        {bookings.length > 0 && (
          <div className="card">
            <h3 className="text-2xl font-semibold text-gray-900 mb-6">Recent Events at This Venue</h3>
            <div className="space-y-4">
              {bookings.slice(0, 3).map((booking) => (
                <div key={booking.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-gray-900">{booking.event?.type || 'Event'}</h4>
                      <p className="text-gray-600 text-sm">{new Date(booking.date).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        booking.status === 'CONFIRMED' ? 'bg-green-100 text-green-800' :
                        booking.status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {booking.status}
                      </span>
                      <p className="text-gray-900 font-semibold mt-2">₹{booking.totalPrice}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
