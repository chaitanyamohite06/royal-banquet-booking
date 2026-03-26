'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { BarChart3, Plus, Edit, Trash2, Search, MapPin, Phone, Mail, Users, DollarSign, ArrowLeft } from 'lucide-react'
import SmartLogo from '../../../components/SmartLogo'

export default function ManageBranches() {
  const [user, setUser] = useState(null)
  const [branches, setBranches] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [editingBranch, setEditingBranch] = useState(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editForm, setEditForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    area: '',
    capacity: 0,
    pricePerDay: 0,
    amenities: [],
    managerEmail: '',
    managerPassword: ''
  })
  const [addForm, setAddForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    area: '',
    capacity: 0,
    pricePerDay: 0,
    amenities: [],
    managerEmail: '',
    managerPassword: ''
  })
  const [newAmenity, setNewAmenity] = useState('')
  const router = useRouter()

  const defaultAmenities = [
    'Air Conditioning', 'Parking', 'Catering Service', 'Decoration Service',
    'Sound System', 'Lighting', 'Stage', 'Dance Floor', 'Bar Service',
    'WiFi', 'Projector', 'Photography Service'
  ]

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
    fetchBranches()
  }, [])

  const fetchBranches = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:4000/api/branches', {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = await response.json()
      setBranches(data)
    } catch (error) {
      console.error('Failed to fetch branches:', error)
    }
  }

  const handleEditBranch = (branch) => {
    setEditingBranch(branch.id)
    setEditForm({
      name: branch.name,
      phone: branch.phone,
      email: branch.email,
      address: branch.address,
      area: branch.area,
      capacity: branch.capacity,
      pricePerDay: branch.pricePerDay,
      amenities: branch.amenities || [],
      managerEmail: branch.managerEmail || '',
      managerPassword: branch.managerPassword || ''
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
        fetchBranches()
      }
    } catch (error) {
      console.error('Failed to update branch:', error)
    }
  }

  const handleDeleteBranch = async (branchId) => {
    if (!confirm('Are you sure you want to delete this branch? This action cannot be undone.')) return
    
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`http://localhost:4000/api/branches/${branchId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })

      if (response.ok) {
        fetchBranches()
      }
    } catch (error) {
      console.error('Failed to delete branch:', error)
    }
  }

  const handleAddBranch = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('http://localhost:4000/api/branches', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(addForm)
      })

      if (response.ok) {
        setShowAddForm(false)
        setAddForm({
          name: '',
          phone: '',
          email: '',
          address: '',
          area: '',
          capacity: 0,
          pricePerDay: 0,
          amenities: [],
          managerEmail: '',
          managerPassword: ''
        })
        fetchBranches()
      }
    } catch (error) {
      console.error('Failed to add branch:', error)
    }
  }

  const handleCancelEdit = () => {
    setEditingBranch(null)
    setEditForm({
      name: '',
      phone: '',
      email: '',
      address: '',
      area: '',
      capacity: 0,
      pricePerDay: 0,
      amenities: [],
      managerEmail: '',
      managerPassword: ''
    })
  }

  const handleCancelAdd = () => {
    setShowAddForm(false)
    setAddForm({
      name: '',
      phone: '',
      email: '',
      address: '',
      area: '',
      capacity: 0,
      pricePerDay: 0,
      amenities: [],
      managerEmail: '',
      managerPassword: ''
    })
  }

  const addAmenity = (formSetter) => {
    if (newAmenity.trim()) {
      formSetter(prev => ({
        ...prev,
        amenities: [...prev.amenities, newAmenity.trim()]
      }))
      setNewAmenity('')
    }
  }

  const removeAmenity = (formSetter, index) => {
    formSetter(prev => ({
      ...prev,
      amenities: prev.amenities.filter((_, i) => i !== index)
    }))
  }

  const filteredBranches = branches.filter(branch => 
    branch.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    branch.area.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (!user) return <div className="flex justify-center items-center min-h-screen">Loading...</div>

  return (
    <div className="min-h-screen bg-gray-50">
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
                onClick={() => router.push('/admin')}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Back to Dashboard</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Manage Branches</h2>
            <p className="text-gray-600 mt-2">Add, edit, and delete banquet hall branches</p>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Add New Branch</span>
          </button>
        </div>

        {/* Search */}
        <div className="card mb-8">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search branches by name or area..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
        </div>

        {/* Add Branch Form */}
        {showAddForm && (
          <div className="card mb-8">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Add New Branch</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Branch Name</label>
                <input
                  type="text"
                  value={addForm.name}
                  onChange={(e) => setAddForm({...addForm, name: e.target.value})}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Area</label>
                <input
                  type="text"
                  value={addForm.area}
                  onChange={(e) => setAddForm({...addForm, area: e.target.value})}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                <input
                  type="tel"
                  value={addForm.phone}
                  onChange={(e) => setAddForm({...addForm, phone: e.target.value})}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={addForm.email}
                  onChange={(e) => setAddForm({...addForm, email: e.target.value})}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                <input
                  type="text"
                  value={addForm.address}
                  onChange={(e) => setAddForm({...addForm, address: e.target.value})}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Capacity</label>
                <input
                  type="number"
                  value={addForm.capacity}
                  onChange={(e) => setAddForm({...addForm, capacity: parseInt(e.target.value)})}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Price per Day</label>
                <input
                  type="number"
                  value={addForm.pricePerDay}
                  onChange={(e) => setAddForm({...addForm, pricePerDay: parseInt(e.target.value)})}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Amenities</label>
                <div className="space-y-2">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={newAmenity}
                      onChange={(e) => setNewAmenity(e.target.value)}
                      placeholder="Add amenity"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                    />
                    <button
                      type="button"
                      onClick={() => addAmenity(setAddForm)}
                      className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {addForm.amenities.map((amenity, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-sm flex items-center space-x-1"
                      >
                        <span>{amenity}</span>
                        <button
                          type="button"
                          onClick={() => removeAmenity(setAddForm, index)}
                          className="text-purple-600 hover:text-purple-800"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Manager Email</label>
                <input
                  type="email"
                  value={addForm.managerEmail}
                  onChange={(e) => setAddForm({...addForm, managerEmail: e.target.value})}
                  className="input-field"
                  placeholder="manager@royalbanquet.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Manager Password</label>
                <input
                  type="password"
                  value={addForm.managerPassword}
                  onChange={(e) => setAddForm({...addForm, managerPassword: e.target.value})}
                  className="input-field"
                  placeholder="Create password for branch manager"
                />
              </div>
            </div>
            <div className="flex space-x-2 mt-6">
              <button
                onClick={handleAddBranch}
                className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
              >
                Add Branch
              </button>
              <button
                onClick={handleCancelAdd}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Branches List */}
        <div className="space-y-6">
          {filteredBranches.map((branch) => (
            <div key={branch.id} className="card">
              {editingBranch === branch.id ? (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Branch Name</label>
                      <input
                        type="text"
                        value={editForm.name}
                        onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Area</label>
                      <input
                        type="text"
                        value={editForm.area}
                        onChange={(e) => setEditForm({...editForm, area: e.target.value})}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                      <input
                        type="tel"
                        value={editForm.phone}
                        onChange={(e) => setEditForm({...editForm, phone: e.target.value})}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                      <input
                        type="email"
                        value={editForm.email}
                        onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                      <input
                        type="text"
                        value={editForm.address}
                        onChange={(e) => setEditForm({...editForm, address: e.target.value})}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Capacity</label>
                      <input
                        type="number"
                        value={editForm.capacity}
                        onChange={(e) => setEditForm({...editForm, capacity: parseInt(e.target.value)})}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Price per Day</label>
                      <input
                        type="number"
                        value={editForm.pricePerDay}
                        onChange={(e) => setEditForm({...editForm, pricePerDay: parseInt(e.target.value)})}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Amenities</label>
                      <div className="space-y-2">
                        <div className="flex space-x-2">
                          <input
                            type="text"
                            value={newAmenity}
                            onChange={(e) => setNewAmenity(e.target.value)}
                            placeholder="Add amenity"
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
                          />
                          <button
                            type="button"
                            onClick={() => addAmenity(setEditForm)}
                            className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700"
                          >
                            Add
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {editForm.amenities.map((amenity, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-sm flex items-center space-x-1"
                            >
                              <span>{amenity}</span>
                              <button
                                type="button"
                                onClick={() => removeAmenity(setEditForm, index)}
                                className="text-purple-600 hover:text-purple-800"
                              >
                                ×
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Manager Email</label>
                      <input
                        type="email"
                        value={editForm.managerEmail}
                        onChange={(e) => setEditForm({...editForm, managerEmail: e.target.value})}
                        className="input-field"
                        placeholder="manager@royalbanquet.com"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">Manager Password</label>
                      <input
                        type="password"
                        value={editForm.managerPassword}
                        onChange={(e) => setEditForm({...editForm, managerPassword: e.target.value})}
                        className="input-field"
                        placeholder="Update password for branch manager"
                      />
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleSaveBranch(branch.id)}
                      className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                    >
                      Save Changes
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-xl font-semibold text-gray-900 mb-2">{branch.name}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                          <div className="flex items-center">
                            <MapPin className="w-4 h-4 mr-2 text-gray-400" />
                            {branch.area}, {branch.address}
                          </div>
                          <div className="flex items-center">
                            <Phone className="w-4 h-4 mr-2 text-gray-400" />
                            {branch.phone}
                          </div>
                          <div className="flex items-center">
                            <Mail className="w-4 h-4 mr-2 text-gray-400" />
                            {branch.email}
                          </div>
                          <div className="flex items-center">
                            <Users className="w-4 h-4 mr-2 text-gray-400" />
                            {branch.capacity} guests
                          </div>
                          <div className="flex items-center">
                            <DollarSign className="w-4 h-4 mr-2 text-gray-400" />
                            ₹{branch.pricePerDay.toLocaleString()}/day
                          </div>
                        </div>
                        {branch.amenities && branch.amenities.length > 0 && (
                          <div className="mt-4">
                            <h4 className="text-sm font-medium text-gray-700 mb-2">Amenities</h4>
                            <div className="flex flex-wrap gap-2">
                              {branch.amenities.map((amenity, index) => (
                                <span
                                  key={index}
                                  className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs"
                                >
                                  {amenity}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={() => handleEditBranch(branch)}
                      className="p-2 text-purple-600 hover:text-purple-700 hover:bg-purple-50 rounded-md transition-colors"
                      title="Edit Branch"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteBranch(branch.id)}
                      className="p-2 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors"
                      title="Delete Branch"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {filteredBranches.length === 0 && (
          <div className="text-center py-12">
            <BarChart3 className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No branches found matching your search.</p>
          </div>
        )}
      </div>
    </div>
  )
}
