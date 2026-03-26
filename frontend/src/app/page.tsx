'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { MapPin, Phone, Mail, Calendar, Users, Star, Crown, Sparkles } from 'lucide-react'
import SmartLogo from '../components/SmartLogo'
import SmartHomeLink from '../components/SmartHomeLink'

export default function Home() {
  const [branches, setBranches] = useState([])

  useEffect(() => {
    fetchBranches()
  }, [])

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
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="nav-royal sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <SmartLogo />
            <nav className="flex space-x-8">
              <Link href="#branches" className="nav-link">Branches</Link>
              <Link href="/branches" className="nav-link">Book Now</Link>
              <Link href="/register-otp" className="btn-primary">Register Now</Link>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="hero-section py-32 px-4 relative overflow-hidden">
        <div className="max-w-7xl mx-auto text-center relative z-10">
          <div className="mb-8">
            <Sparkles className="w-12 h-12 text-yellow-300 mx-auto mb-4 floating" />
          </div>
          <h2 className="text-6xl font-bold text-white mb-6 leading-tight drop-shadow-lg">
            Premium Banquet Halls in Pune
          </h2>
          <p className="text-2xl text-white mb-12 max-w-3xl mx-auto drop-shadow-lg">
            10 luxurious venues for weddings, birthdays, and corporate events
          </p>
          <div className="flex justify-center space-x-6">
            <Link href="/login" className="btn-primary text-xl px-12 py-5">
              Book Your Dream Event
            </Link>
            <Link href="#branches" className="btn-secondary text-xl px-12 py-5">
              View Royal Venues
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-4 dark-section">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h3 className="text-4xl font-bold text-white mb-4">Why Choose Royal Banquet</h3>
            <p className="text-gray-300 text-lg">Experience luxury and excellence in every celebration</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="feature-card text-center group">
              <div className="w-20 h-20 bg-gradient-to-r from-purple-600 to-purple-700 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <Users className="w-10 h-10 text-white" />
              </div>
              <h4 className="text-2xl font-bold mb-4 text-white">Royal Capacity</h4>
              <p className="text-gray-300 text-lg">Perfect for intimate gatherings to grand celebrations (50-600 guests)</p>
            </div>
            <div className="feature-card text-center group">
              <div className="w-20 h-20 bg-gradient-to-r from-purple-600 to-purple-700 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <Calendar className="w-10 h-10 text-white" />
              </div>
              <h4 className="text-2xl font-bold mb-4 text-white">Effortless Booking</h4>
              <p className="text-gray-300 text-lg">Online booking with instant confirmation and dedicated support</p>
            </div>
            <div className="feature-card text-center group">
              <div className="w-20 h-20 bg-gradient-to-r from-purple-600 to-purple-700 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform">
                <Star className="w-10 h-10 text-white" />
              </div>
              <h4 className="text-2xl font-bold mb-4 text-white">Premium Service</h4>
              <p className="text-gray-300 text-lg">Catering, decoration, and event management with royal touch</p>
            </div>
          </div>
        </div>
      </section>

      {/* Branches Preview */}
      <section id="branches" className="py-24 px-4 dark-section-light">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h3 className="text-4xl font-bold text-white mb-4">Our 10 Premium Locations</h3>
            <p className="text-gray-300 text-lg">Strategically located across Pune for your convenience</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {branches.slice(0, 6).map((branch) => (
              <div key={branch.id} className="card hover:shadow-3xl transform hover:scale-105 transition-all duration-300">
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
                <h4 className="text-2xl font-bold mb-3 text-white">{branch.name}</h4>
                <div className="flex items-center text-gray-300 mb-3">
                  <MapPin className="w-5 h-5 mr-3 text-purple-400" />
                  <span className="font-medium">{branch.area}, Pune</span>
                </div>
                <div className="flex items-center text-gray-300 mb-6">
                  <Phone className="w-5 h-5 mr-3 text-purple-400" />
                  <span className="font-medium">{branch.phone}</span>
                </div>
                <Link href={`/branches/${branch.id}`} className="btn-primary block text-center">
                  View Royal Details
                </Link>
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link href="/branches" className="btn-secondary text-lg px-8 py-4">
              View All 10 Royal Locations
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-6">
                <div className="logo-container w-10 h-10 bg-gradient-to-r from-amber-500 to-orange-600 rounded-lg flex items-center justify-center">
                  <Crown className="w-5 h-5 text-white" />
                </div>
                <h4 className="text-2xl font-bold text-royal">Royal Banquet</h4>
              </div>
              <p className="text-gray-400 text-lg">Premium event venues in Pune since 2020</p>
            </div>
            <div>
              <h4 className="text-xl font-bold mb-6">Quick Links</h4>
              <ul className="space-y-3 text-gray-400">
                <li><Link href="/login" className="hover:text-white transition-colors">Book Event</Link></li>
                <li><Link href="/branches" className="hover:text-white transition-colors">Our Venues</Link></li>
                <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xl font-bold mb-6">Contact</h4>
              <div className="space-y-3 text-gray-400">
                <div className="flex items-center">
                  <Phone className="w-5 h-5 mr-3" />
                  <span>+91 98765 43210</span>
                </div>
                <div className="flex items-center">
                  <Mail className="w-5 h-5 mr-3" />
                  <span>info@royalbanquet.com</span>
                </div>
              </div>
            </div>
            <div>
              <h4 className="text-xl font-bold mb-6">Royal Events</h4>
              <ul className="space-y-3 text-gray-400">
                <li>Weddings</li>
                <li>Birthday Parties</li>
                <li>Corporate Events</li>
                <li>Other Functions</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
            <p className="text-lg">&copy; 2024 Royal Banquet Halls. All rights reserved.</p>
            <p className="mt-2">Creating memorable events in Pune since 2020</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
