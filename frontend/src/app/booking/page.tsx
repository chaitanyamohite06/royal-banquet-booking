'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Calendar, Users, MapPin, DollarSign, Clock, CreditCard, QrCode, Music, Camera, Utensils, Crown } from 'lucide-react'
import SmartLogo from '../../components/SmartLogo'
import SmartHomeLink from '../../components/SmartHomeLink'
import AuthButton from '../../components/AuthButton'

export default function Booking() {
  const [branches, setBranches] = useState([])
  const [events, setEvents] = useState([])
  const [selectedBranch, setSelectedBranch] = useState('')
  const [selectedEvent, setSelectedEvent] = useState('')
  const [selectedDate, setSelectedDate] = useState('')
  const [availableSlots, setAvailableSlots] = useState([])
  const [isLoadingSlots, setIsLoadingSlots] = useState(false)
  const [guestCount, setGuestCount] = useState('')
  const [specialRequests, setSpecialRequests] = useState('')
  const [selectedAmenities, setSelectedAmenities] = useState([])
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    email: ''
  })
  const [paymentMethod, setPaymentMethod] = useState('STRIPE')
  const [currentStep, setCurrentStep] = useState(1)
  const [totalPrice, setTotalPrice] = useState(0)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [dateError, setDateError] = useState('')
  const [showVenuePaymentNotice, setShowVenuePaymentNotice] = useState(false)
  const router = useRouter()
  const searchParams = useSearchParams()

  // Available amenities
  const amenities = [
    { id: 'catering', name: 'Catering', icon: Utensils, description: 'In-house catering with multiple cuisine options' },
    { id: 'decoration', name: 'Decoration Service', icon: Crown, description: 'Professional event decoration and theme setup' },
    { id: 'music', name: 'Music System', icon: Music, description: 'Premium sound system with DJ support' },
    { id: 'photography', name: 'Photography', icon: Camera, description: 'Professional photography and videography services' }
  ]

  useEffect(() => {
    fetchBranches()
    fetchEvents()
    
    // Check if branch is pre-selected from query params
    const branchId = searchParams.get('branch')
    if (branchId) {
      setSelectedBranch(branchId)
    }

    // Auto-fill customer info from logged-in user
    const userData = localStorage.getItem('user')
    if (userData) {
      const user = JSON.parse(userData)
      setCustomerInfo({
        name: user.name || '',
        phone: user.phone || '',
        email: user.email || ''
      })
    }
  }, [searchParams])

  useEffect(() => {
    calculatePrice()
  }, [selectedBranch, selectedEvent, guestCount, selectedAmenities])

  // Check availability when date is selected
  useEffect(() => {
    if (selectedDate && selectedBranch) {
      checkAvailability()
    }
  }, [selectedDate, selectedBranch])

  const checkAvailability = async () => {
    if (!selectedDate || !selectedBranch) return
    
    setIsLoadingSlots(true)
    try {
      const response = await fetch(`http://localhost:4000/api/bookings/availability?branchId=${selectedBranch}&date=${selectedDate}`)
      const data = await response.json()
      setAvailableSlots(data.availableSlots || [])
    } catch (error) {
      console.error('Failed to check availability:', error)
      setAvailableSlots([])
    } finally {
      setIsLoadingSlots(false)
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

  const fetchEvents = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/events')
      const data = await response.json()
      console.log('Fetched events:', data)
      setEvents(data)
      
      // If no events from API, add default events
      if (!data || data.length === 0) {
        console.log('No events from API, using default events')
        const defaultEvents = [
          { id: '1', type: 'Wedding', multiplier: 1.5 },
          { id: '2', type: 'Birthday', multiplier: 1.2 },
          { id: '3', type: 'Corporate Event', multiplier: 1.3 },
          { id: '4', type: 'Anniversary', multiplier: 1.1 },
          { id: '5', type: 'Engagement', multiplier: 1.4 }
        ]
        setEvents(defaultEvents)
      }
    } catch (error) {
      console.error('Failed to fetch events:', error)
      // Add default events on error
      const defaultEvents = [
        { id: '1', type: 'Wedding', multiplier: 1.5 },
        { id: '2', type: 'Birthday', multiplier: 1.2 },
        { id: '3', type: 'Corporate Event', multiplier: 1.3 },
        { id: '4', type: 'Anniversary', multiplier: 1.1 },
        { id: '5', type: 'Engagement', multiplier: 1.4 }
      ]
      setEvents(defaultEvents)
    }
  }

  const calculatePrice = () => {
    if (selectedBranch && selectedEvent && guestCount) {
      const branch = branches.find(b => b.id === selectedBranch)
      const event = events.find(e => e.id === selectedEvent)
      if (branch && event) {
        const basePrice = branch.pricePerDay || 50000
        const eventMultiplier = event.multiplier || 1
        const guestPrice = Math.max(0, (parseInt(guestCount) - 100) * 500)
        const amenitiesPrice = selectedAmenities.length * 5000 // ₹5000 per amenity
        setTotalPrice(Math.round(basePrice * eventMultiplier + guestPrice + amenitiesPrice))
      }
    }
  }

  const validateDate = (date) => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const selectedDate = new Date(date)
    selectedDate.setHours(0, 0, 0, 0)
    
    if (selectedDate < today) {
      setDateError('Date cannot be before today')
      return false
    } else {
      setDateError('')
      return true
    }
  }

  const handleDateChange = (e) => {
    const date = e.target.value
    setSelectedDate(date)
    validateDate(date)
  }

  const handleAmenityToggle = (amenityId) => {
    setSelectedAmenities(prev => 
      prev.includes(amenityId) 
        ? prev.filter(id => id !== amenityId)
        : [...prev, amenityId]
    )
  }

  const handlePaymentMethodChange = (method) => {
    setPaymentMethod(method)
    if (method === 'OFFLINE') {
      setShowVenuePaymentNotice(true)
      // Auto-hide notification after 5 seconds
      setTimeout(() => setShowVenuePaymentNotice(false), 5000)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setIsLoading(true)
    
    // Validate date before submission
    const isDateValid = validateDate(selectedDate)
    
    if (!isDateValid) {
      setError('Please fix the date error before submitting')
      setIsLoading(false)
      return
    }
    
    // Get user data for userId
    const userData = localStorage.getItem('user')
    const userId = userData ? JSON.parse(userData).id : 'guest'
    
    const bookingData = {
      branchId: selectedBranch,
      hallId: 'default-hall',
      eventId: selectedEvent,
      userId: userId,
      date: selectedDate,
      startTime: '09:00', // Default start time
      endTime: '23:59',
      guestCount: parseInt(guestCount),
      totalPrice,
      paymentMethod,
      paymentStatus: 'PENDING',
      specialReq: specialRequests,
      customerName: customerInfo.name,
      customerPhone: customerInfo.phone,
      customerEmail: customerInfo.email,
      amenities: selectedAmenities,
      isOffline: paymentMethod === 'OFFLINE'
    }

    try {
      const response = await fetch('http://localhost:4000/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingData)
      })
      
      if (response.ok) {
        const data = await response.json()
        console.log('Booking created:', data)
        
        // Save booking details to localStorage for confirmation page
        const bookingForConfirmation = {
          ...bookingData,
          id: data.id,
          totalPrice: data.totalPrice,
          createdAt: data.createdAt,
          status: data.status
        }
        localStorage.setItem('pendingBooking', JSON.stringify(bookingForConfirmation))
        localStorage.setItem('bookingConfirmation', JSON.stringify({
          customerName: bookingData.customerName,
          customerEmail: bookingData.customerEmail,
          customerPhone: bookingData.customerPhone,
          eventName: events.find(e => e.id === bookingData.eventId)?.type || 'Unknown Event',
          branchName: selectedBranch?.name || 'Unknown Branch',
          eventDate: bookingData.date,
          guestCount: bookingData.guestCount,
          totalPrice: data.totalPrice
        }))
        
        setSuccess('Booking created successfully!')
        router.push('/booking/confirmation')
      } else {
        const errorData = await response.json()
        console.error('Booking failed:', errorData)
        
        // Show specific error messages
        if (errorData.error && errorData.error.includes('already booked')) {
          setError('This date is already booked. Please choose a different date.')
        } else if (errorData.error && errorData.error.includes('validation')) {
          setError('Please fill in all required fields correctly.')
        } else {
          setError(`Booking failed: ${errorData.error || 'Please try again'}`)
        }
      }
    } catch (error) {
      console.error('Booking error:', error)
      setError('Booking failed. Please check your connection and try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const nextStep = () => {
    if (currentStep < 3) setCurrentStep(currentStep + 1)
  }

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1)
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="nav-royal sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <SmartLogo />
            </div>
            <nav className="flex space-x-8">
              <SmartHomeLink className="nav-link">Home</SmartHomeLink>
              <a href="/branches" className="nav-link">Branches</a>
              <a href="/booking" className="nav-link">Booking</a>
              <AuthButton className="" />
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  currentStep >= step ? 'bg-purple-600 text-white' : 'bg-gray-300 text-gray-600'
                }`}>
                  {step}
                </div>
                {step < 3 && (
                  <div className={`w-24 h-1 mx-2 ${
                    currentStep > step ? 'bg-purple-600' : 'bg-gray-300'
                  }`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-sm">
            <span className={currentStep >= 1 ? 'text-purple-600 font-medium' : 'text-white font-medium'}>
              Select Venue
            </span>
            <span className={currentStep >= 2 ? 'text-purple-600 font-medium' : 'text-white font-medium'}>
              Choose Amenities
            </span>
            <span className={currentStep >= 3 ? 'text-purple-600 font-medium' : 'text-white font-medium'}>
              Payment
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Step 1: Select Venue */}
          {currentStep === 1 && (
            <div className="card">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Select Your Venue</h2>
              
              <div className="mb-6">
                <label className="block text-sm font-medium text-white mb-2">Branch</label>
                <select
                  value={selectedBranch}
                  onChange={(e) => setSelectedBranch(e.target.value)}
                  className="input-field"
                  required
                >
                  <option value="">Select a branch</option>
                  {branches.map((branch) => (
                    <option key={branch.id} value={branch.id}>
                      {branch.name} - {branch.area} (Capacity: {branch.capacity})
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-white mb-2">Event Type</label>
                <select
                  value={selectedEvent}
                  onChange={(e) => setSelectedEvent(e.target.value)}
                  className="input-field"
                  required
                >
                  <option value="">Select event type</option>
                  {events.map((event) => (
                    <option key={event.id} value={event.id}>
                      {event.type}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Date</label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={handleDateChange}
                    className="input-field"
                    min={new Date().toISOString().split('T')[0]}
                    required
                  />
                  {dateError && (
                    <p className="text-red-500 text-sm mt-1 text-white">{dateError}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Availability</label>
                  {isLoadingSlots ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 border-t-transparent"></div>
                      <span className="ml-2 text-white">Checking availability...</span>
                    </div>
                  ) : selectedDate ? (
                    <div className={`p-3 rounded-lg text-center ${
                      isLoadingSlots ? 'bg-gray-100 text-gray-600' : 
                      availableSlots.length > 0 ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
                    }`}>
                      {isLoadingSlots ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 border-t-transparent"></div>
                      ) : selectedDate ? (
                        <div>
                          <p className="font-medium">✅ Available</p>
                        </div>
                      ) : (
                        <div>
                          <p className="font-medium">❌ Not Available</p>
                          <p className="text-sm text-white">This date is fully booked</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-3 bg-gray-50 border border-gray-200 text-white rounded-lg text-center">
                      <p className="text-sm text-white">Select a date to check availability</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-white mb-2">Number of Guests</label>
                <input
                  type="number"
                  value={guestCount}
                  onChange={(e) => setGuestCount(e.target.value)}
                  className="input-field"
                  min="1"
                  required
                />
              </div>

              <button
                type="button"
                onClick={nextStep}
                className="btn-primary w-full"
                disabled={!selectedBranch || !selectedEvent || !selectedDate || !guestCount || !!dateError}
              >
                Continue to Amenities
              </button>
            </div>
          )}

          {/* Step 2: Select Amenities */}
          {currentStep === 2 && (
            <div className="card">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Choose Amenities</h2>
              <p className="text-gray-600 mb-6">Select additional services for your event (₹5,000 per amenity)</p>
              
              <div className="grid md:grid-cols-2 gap-4 mb-6">
                {amenities.map((amenity) => (
                  <label
                    key={amenity.id}
                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                      selectedAmenities.includes(amenity.id)
                        ? 'border-purple-600 bg-purple-50'
                        : 'border-gray-300 hover:border-purple-400'
                    }`}
                  >
                    <div className="flex items-start">
                      <input
                        type="checkbox"
                        checked={selectedAmenities.includes(amenity.id)}
                        onChange={() => handleAmenityToggle(amenity.id)}
                        className="mr-3 mt-1"
                      />
                      <div className="flex-1">
                        <div className="flex items-center mb-2">
                          <amenity.icon className="w-6 h-6 mr-2 text-purple-600" />
                          <span className="font-semibold text-gray-900">{amenity.name}</span>
                        </div>
                        <p className="text-sm text-gray-600">{amenity.description}</p>
                      </div>
                    </div>
                  </label>
                ))}
              </div>

              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Selected Amenities</h3>
                {selectedAmenities.length === 0 ? (
                  <p className="text-gray-500">No amenities selected</p>
                ) : (
                  <div className="space-y-2">
                    {selectedAmenities.map((amenityId) => {
                      const amenity = amenities.find(a => a.id === amenityId)
                      return (
                        <div key={amenityId} className="flex items-center text-gray-700">
                          <span className="font-medium text-white">Selected Amenities</span>
                          <span className="ml-2 text-purple-600">+₹5,000</span>
                        </div>
                      )
                    })}
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between">
                        <span className="font-semibold text-white">Amenities Total:</span>
                        <span className="font-bold text-purple-600">+₹{(selectedAmenities.length * 5000).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Your Name</label>
                  <input
                    type="text"
                    value={customerInfo.name}
                    onChange={(e) => setCustomerInfo({...customerInfo, name: e.target.value})}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-white mb-2">Phone Number</label>
                  <input
                    type="tel"
                    value={customerInfo.phone}
                    onChange={(e) => setCustomerInfo({...customerInfo, phone: e.target.value})}
                    className="input-field"
                    required
                  />
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-white mb-2">Email Address</label>
                <input
                  type="email"
                  value={customerInfo.email}
                  onChange={(e) => setCustomerInfo({...customerInfo, email: e.target.value})}
                  className="input-field"
                  required
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-white mb-2">Special Requests (Optional)</label>
                <textarea
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  className="input-field"
                  rows={4}
                  placeholder="Any special requirements for your event..."
                />
              </div>

              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={prevStep}
                  className="px-6 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={nextStep}
                  className="btn-primary"
                  disabled={!customerInfo.name || !customerInfo.phone || !customerInfo.email}
                >
                  Continue to Payment
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Payment */}
          {currentStep === 3 && (
            <div className="card">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Payment Details</h2>
              
              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                  {error}
                </div>
              )}
              
              {/* Booking Summary */}
              <div className="bg-gray-50 rounded-lg p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Summary</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Venue:</span>
                    <span className="font-semibold text-white">{branches.find(b => b.id === selectedBranch)?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Event Type:</span>
                    <span className="font-medium text-white">{events.find(e => e.id === selectedEvent)?.type}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Date:</span>
                    <span className="font-medium text-white">{new Date(selectedDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Guests:</span>
                    <span className="font-medium text-white">{guestCount}</span>
                  </div>
                  {selectedAmenities.length > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Amenities:</span>
                      <span className="font-medium">
                        {selectedAmenities.map(id => {
                          const amenity = amenities.find(a => a.id === id)
                          return amenity.name
                        }).join(', ')}
                      </span>
                    </div>
                  )}
                  <div className="border-t pt-2 mt-2">
                    <div className="flex justify-between">
                      <span className="text-lg font-semibold">Total Amount:</span>
                      <span className="text-lg font-bold text-purple-600">₹{totalPrice.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Venue Payment Notice */}
              {showVenuePaymentNotice && (
                <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg mb-6 flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <p className="font-medium">Pay at Venue Selected</p>
                    <p className="text-sm">Please visit branch to complete payment. Cash payments are only accepted at venue.</p>
                  </div>
                  <button 
                    onClick={() => setShowVenuePaymentNotice(false)}
                    className="ml-auto text-amber-600 hover:text-amber-800"
                  >
                    ×
                  </button>
                </div>
              )}

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-4">Payment Method</label>
                <div className="space-y-3">
                  <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="payment"
                      value="STRIPE"
                      checked={paymentMethod === 'STRIPE'}
                      onChange={(e) => handlePaymentMethodChange(e.target.value)}
                      className="mr-3"
                    />
                    <CreditCard className="w-5 h-5 mr-3 text-blue-600" />
                    <div className="flex-1">
                      <p className="font-medium">Credit/Debit Card</p>
                      <p className="text-sm text-gray-600">Pay securely with Stripe. All major cards accepted.</p>
                      <p className="text-xs text-green-600 mt-1">✓ Instant confirmation ✓ Secure payment</p>
                    </div>
                  </label>
                  
                  <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="payment"
                      value="UPI"
                      checked={paymentMethod === 'UPI'}
                      onChange={(e) => handlePaymentMethodChange(e.target.value)}
                      className="mr-3"
                    />
                    <QrCode className="w-5 h-5 mr-3 text-green-600" />
                    <div className="flex-1">
                      <p className="font-medium">UPI Payment</p>
                      <p className="text-sm text-gray-600">Scan QR code to pay. Supports all UPI apps.</p>
                      <p className="text-xs text-green-600 mt-1">✓ No extra charges ✓ Instant confirmation</p>
                    </div>
                  </label>
                  
                  <label className="flex items-center p-4 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="payment"
                      value="OFFLINE"
                      checked={paymentMethod === 'OFFLINE'}
                      onChange={(e) => handlePaymentMethodChange(e.target.value)}
                      className="mr-3"
                    />
                    <DollarSign className="w-5 h-5 mr-3 text-orange-600" />
                    <div className="flex-1">
                      <p className="font-medium">Pay at Venue</p>
                      <p className="text-sm text-gray-600">Visit branch to complete payment. Cash/Card accepted at venue.</p>
                      <p className="text-xs text-orange-600 mt-1">⚠ Cash not allowed online ✓ Pay at branch</p>
                    </div>
                  </label>
                </div>
              </div>

              <div className="flex justify-between">
                <button
                  type="button"
                  onClick={prevStep}
                  className="px-6 py-3 border border-gray-300 rounded-lg font-medium hover:bg-gray-50"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className={`btn-primary ${paymentMethod === 'OFFLINE' ? 'bg-orange-600 hover:bg-orange-700' : ''}`}
                  disabled={isLoading || (paymentMethod === 'OFFLINE' ? false : false)}
                >
                  {isLoading ? 'Processing...' : (paymentMethod === 'OFFLINE' ? 'Confirm Booking (Pay at Venue)' : 'Proceed to Payment')}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}
