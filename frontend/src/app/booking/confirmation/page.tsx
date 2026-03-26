'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { CheckCircle, Calendar, MapPin, Users, Phone, Mail, ArrowLeft, Crown, Utensils, Music, Camera } from 'lucide-react'

export default function BookingConfirmation() {
  const [bookingDetails, setBookingDetails] = useState(null)
  const [branches, setBranches] = useState([])
  const [events, setEvents] = useState([])
  const [countdown, setCountdown] = useState(30)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()
  const searchParams = useSearchParams()

  // Amenities mapping
  const amenities = [
    { id: 'catering', name: 'Catering', icon: Utensils },
    { id: 'decoration', name: 'Decoration Service', icon: Crown },
    { id: 'music', name: 'Music System', icon: Music },
    { id: 'photography', name: 'Photography', icon: Camera }
  ]

  useEffect(() => {
    // Get booking data from localStorage
    const storedBooking = localStorage.getItem('lastBooking')
    if (storedBooking) {
      try {
        const booking = JSON.parse(storedBooking)
        setBookingDetails(booking)
        // Don't clear immediately - let user refresh if needed
      } catch (error) {
        console.error('Failed to parse booking data:', error)
      }
    } else {
      // Check if we have booking ID in URL params as fallback
      const bookingId = searchParams.get('bookingId')
      if (bookingId) {
        // Could fetch booking details from API here if needed
        console.log('No booking data found, but booking ID provided:', bookingId)
      }
    }
    
    setIsLoading(false)

    // Fetch branches and events for display names
    fetchBranches()
    fetchEvents()

    // Countdown timer
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          router.push('/dashboard')
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [router, searchParams])

  const fetchBranches = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/branches')
      const data = await response.json()
      setBranches(data)
    } catch (error) {
      console.error('Failed to fetch branches')
    }
  }

  const fetchEvents = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/events')
      const data = await response.json()
      setEvents(data)
    } catch (error) {
      console.error('Failed to fetch events')
    }
  }

  const getBranchName = (branchId) => {
    const branch = branches.find(b => b.id === branchId)
    return branch ? branch.name : 'Unknown Branch'
  }

  const getEventType = (eventId) => {
    const event = events.find(e => e.id === eventId)
    return event ? event.type : 'Unknown Event'
  }

  const getAmenityName = (amenityId) => {
    const amenity = amenities.find(a => a.id === amenityId)
    return amenity ? amenity.name : amenityId
  }

  const handleGoToDashboard = () => {
    // Clear booking data when user manually navigates away
    localStorage.removeItem('lastBooking')
    router.push('/dashboard')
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
              <a href="/" className="text-gray-700 hover:text-purple-600">Home</a>
              <a href="/branches" className="text-gray-700 hover:text-purple-600">Branches</a>
              <a href="/booking" className="text-gray-700 hover:text-purple-600">Book Now</a>
              <a href="/login" className="btn-primary">Login</a>
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-4xl font-bold text-gray-900 mb-4">Booking Confirmed!</h2>
          <p className="text-xl text-gray-600">Your event has been successfully booked</p>
        </div>

        <div className="card">
          <h3 className="text-2xl font-semibold text-gray-900 mb-6">Booking Details</h3>
          
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 border-t-transparent mx-auto mb-4"></div>
              <p className="text-gray-600">Loading booking details...</p>
            </div>
          ) : !bookingDetails ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-yellow-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Booking Information Not Found</h3>
              <p className="text-gray-600 mb-4">The booking details could not be loaded. This might happen if you refreshed the page or the booking session expired.</p>
              <div className="space-y-3">
                <button
                  onClick={handleGoToDashboard}
                  className="btn-primary"
                >
                  Go to Dashboard
                </button>
                <a href="/booking" className="block text-purple-600 hover:text-purple-700">
                  Make a New Booking
                </a>
              </div>
            </div>
          ) : (
            <>
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <Calendar className="w-5 h-5 text-purple-600" />
                    <div>
                      <p className="text-sm text-gray-600">Event Date</p>
                      <p className="font-semibold">{new Date(bookingDetails.date).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <MapPin className="w-5 h-5 text-purple-600" />
                    <div>
                      <p className="text-sm text-gray-600">Venue</p>
                      <p className="font-semibold">{getBranchName(bookingDetails.branchId)}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Users className="w-5 h-5 text-purple-600" />
                    <div>
                      <p className="text-sm text-gray-600">Event Type</p>
                      <p className="font-semibold">{getEventType(bookingDetails.eventId)}</p>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <Users className="w-5 h-5 text-purple-600" />
                    <div>
                      <p className="text-sm text-gray-600">Guest Count</p>
                      <p className="font-semibold">{bookingDetails.guestCount} Guests</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Phone className="w-5 h-5 text-purple-600" />
                    <div>
                      <p className="text-sm text-gray-600">Contact</p>
                      <p className="font-semibold">{bookingDetails.customerPhone}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Mail className="w-5 h-5 text-purple-600" />
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      <p className="font-semibold">{bookingDetails.customerEmail}</p>
                    </div>
                  </div>
                </div>
              </div>

              {bookingDetails.amenities && bookingDetails.amenities.length > 0 && (
                <div className="mt-6 p-4 bg-purple-50 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-2">Selected Amenities</h4>
                  <div className="flex flex-wrap gap-2">
                    {bookingDetails.amenities.map((amenityId, index) => {
                      const amenity = amenities.find(a => a.id === amenityId)
                      return (
                        <span key={index} className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm">
                          {amenity ? amenity.name : getAmenityName(amenityId)}
                        </span>
                      )
                    })}
                  </div>
                </div>
              )}

              {bookingDetails.specialReq && (
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-2">Special Requests</h4>
                  <p className="text-gray-700">{bookingDetails.specialReq}</p>
                </div>
              )}

              <div className="border-t mt-8 pt-8">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-600">Booking ID</p>
                    <p className="font-semibold text-lg">#{bookingDetails.id || 'RB' + new Date().getTime()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Total Amount</p>
                    <p className="font-bold text-2xl text-purple-600">₹{bookingDetails.totalPrice?.toLocaleString() || '0'}</p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Next Steps */}
        <div className="mt-8 card">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">What's Next?</h3>
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-purple-600 font-semibold text-sm">1</span>
              </div>
              <div>
                <p className="font-medium text-gray-900">Confirmation Email</p>
                <p className="text-gray-600 text-sm">You'll receive a detailed confirmation email shortly</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-purple-600 font-semibold text-sm">2</span>
              </div>
              <div>
                <p className="font-medium text-gray-900">Venue Coordinator Contact</p>
                <p className="text-gray-600 text-sm">Our team will call you within 24 hours to discuss arrangements</p>
              </div>
            </div>
            
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                <span className="text-purple-600 font-semibold text-sm">3</span>
              </div>
              <div>
                <p className="font-medium text-gray-900">Finalize Details</p>
                <p className="text-gray-600 text-sm">Complete payment and finalize event details 7 days before the event</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => window.print()}
            className="btn-primary"
          >
            Print Confirmation
          </button>
          <button
            onClick={handleGoToDashboard}
            className="px-6 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 text-center"
          >
            Go to Dashboard
          </button>
        </div>

        {/* Redirect Notice */}
        <div className="mt-8 text-center">
          <p className="text-gray-600 text-sm">
            You will be automatically redirected to your dashboard in <span id="countdown" className="font-semibold text-purple-600">{countdown}</span> seconds
          </p>
          <button
            onClick={handleGoToDashboard}
            className="mt-2 text-purple-600 hover:text-purple-700 text-sm underline"
          >
            Go now
          </button>
        </div>
      </div>
    </div>
  )
}
