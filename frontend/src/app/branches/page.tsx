'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { MapPin, Phone, Users, Star, Search, Filter } from 'lucide-react'
import SmartLogo from '../../components/SmartLogo'
import SmartHomeLink from '../../components/SmartHomeLink'
import AuthButton from '../../components/AuthButton'

export default function Branches() {
  const [branches, setBranches] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedArea, setSelectedArea] = useState('all')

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

  const filteredBranches = branches.filter(branch => {
    const matchesSearch = branch.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         branch.area.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesArea = selectedArea === 'all' || branch.area === selectedArea
    return matchesSearch && matchesArea
  })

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

  const areas = Array.from(new Set(branches.map(branch => branch.area)))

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
              <Link href="/branches" className="nav-link">Branches</Link>
              <Link href="/booking" className="nav-link">Book Now</Link>
              <AuthButton className="" />
            </nav>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Title */}
        <div className="text-center mb-8">
          <h2 className="text-4xl font-bold text-white mb-4">Our Premium Venues</h2>
          <p className="text-xl text-gray-300">10 luxurious banquet halls across Pune</p>
        </div>

        {/* Search and Filter */}
        <div className="feature-card mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search venues..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-field pl-10"
                />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-gray-300" />
              <select
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
                className="input-field"
              >
                <option value="all">All Areas</option>
                {areas.map(area => (
                  <option key={area} value={area}>{area}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Branches Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBranches.map(branch => (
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
              <h3 className="text-2xl font-bold text-white mb-3">{branch.name}</h3>
              <div className="space-y-2 mb-4">
                <div className="flex items-center text-white">
                  <MapPin className="w-5 h-5 mr-3 text-amber-400" />
                  <span>{branch.area}, Pune</span>
                </div>
                <div className="flex items-center text-white">
                  <Users className="w-5 h-5 mr-3 text-amber-400" />
                  <span>Capacity: {branch.capacity} guests</span>
                </div>
                <div className="flex items-center text-white">
                  <Phone className="w-5 h-5 mr-3 text-amber-400" />
                  <span>{branch.phone}</span>
                </div>
                <div className="flex items-center text-white">
                  <span className="text-2xl font-bold text-amber-400">₹{branch.pricePerDay ? branch.pricePerDay.toLocaleString() : 'N/A'}</span>
                  <span className="ml-2 text-sm">/day</span>
                </div>
              </div>

              <Link 
                href={`/branches/${branch.id}`}
                className="btn-primary block text-center"
              >
                View Details
              </Link>
            </div>
          ))}
        </div>

        {filteredBranches.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">No branches found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  )
}
