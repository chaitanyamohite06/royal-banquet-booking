'use client'

import { useState } from 'react'
import { MapPin, Phone, Mail, Calendar, Users, Star, Award, Crown, Heart, Sparkles } from 'lucide-react'
import SmartLogo from '../../components/SmartLogo'
import SmartHomeLink from '../../components/SmartHomeLink'
import AuthButton from '../../components/AuthButton'

export default function About() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    // Handle form submission
    console.log('Form submitted:', formData)
    // Reset form
    setFormData({ name: '', email: '', phone: '', message: '' })
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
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
            <nav className="flex items-center space-x-4">
              <SmartHomeLink className="nav-link">Home</SmartHomeLink>
              <a href="/branches" className="nav-link">Venues</a>
              <a href="/branches" className="nav-link">Book Now</a>
              <a href="/contact" className="nav-link">Contact Us</a>
              <a href="/about" className="nav-link">About Us</a>
              <AuthButton className="" />
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="mb-8">
            <div className="w-20 h-20 bg-gradient-to-r from-amber-500 to-orange-600 rounded-2xl mx-auto mb-6 flex items-center justify-center floating">
              <Crown className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-5xl font-bold text-white mb-6">About Royal Banquet Halls</h1>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              Creating unforgettable moments since 2020, we are Pune's premier destination for luxurious celebrations and memorable events.
            </p>
          </div>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-white mb-6">Our Royal Story</h2>
              <div className="space-y-4 text-gray-300 text-lg">
                <p>
                  Founded in 2020, Royal Banquet Halls began with a simple vision: to create extraordinary spaces where dreams come to life. What started as a single venue has grown into Pune's most trusted name in luxury event hosting.
                </p>
                <p>
                  Our journey has been marked by countless celebrations - from grand weddings to corporate galas, from intimate birthday parties to milestone anniversaries. Each event has added to our legacy of excellence and hospitality.
                </p>
                <p>
                  Today, with 10 premium locations across Pune, we continue to uphold our commitment to perfection, innovation, and the art of celebration.
                </p>
              </div>
              <div className="mt-8 flex items-center space-x-8">
                <div className="text-center">
                  <div className="text-3xl font-bold text-amber-400">10+</div>
                  <div className="text-gray-400">Premium Venues</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-amber-400">5000+</div>
                  <div className="text-gray-400">Events Hosted</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-amber-400">4.9</div>
                  <div className="text-gray-400">Customer Rating</div>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="w-full h-96 bg-gradient-to-r from-purple-700 to-purple-800 rounded-2xl flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-black/20"></div>
                <div className="relative z-10 text-center">
                  <Award className="w-24 h-24 text-amber-400 mx-auto mb-4" />
                  <p className="text-white text-xl font-semibold">Excellence in Hospitality</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Our Values */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-white text-center mb-12">Our Royal Values</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="feature-card text-center p-8">
              <div className="w-16 h-16 bg-gradient-to-r from-amber-500 to-orange-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Crown className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Excellence</h3>
              <p className="text-gray-300">
                We pursue perfection in every detail, from venue preparation to service delivery, ensuring your event exceeds expectations.
              </p>
            </div>
            <div className="feature-card text-center p-8">
              <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Heart className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Passion</h3>
              <p className="text-gray-300">
                Our team is driven by a genuine passion for creating magical moments and turning your dreams into reality.
              </p>
            </div>
            <div className="feature-card text-center p-8">
              <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-4">Innovation</h3>
              <p className="text-gray-300">
                We continuously evolve our services and venues to bring you the latest in event technology and luxury experiences.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Our Team */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-white text-center mb-12">Meet Our Royal Team</h2>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="feature-card text-center">
              <div className="w-24 h-24 bg-gradient-to-r from-amber-500 to-orange-600 rounded-full mx-auto mb-4 flex items-center justify-center">
                <Users className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Royal Leadership</h3>
              <p className="text-gray-300 text-sm">Visionary leaders guiding our royal journey</p>
            </div>
            <div className="feature-card text-center">
              <div className="w-24 h-24 bg-gradient-to-r from-purple-500 to-purple-600 rounded-full mx-auto mb-4 flex items-center justify-center">
                <Star className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Event Experts</h3>
              <p className="text-gray-300 text-sm">Specialists in creating memorable celebrations</p>
            </div>
            <div className="feature-card text-center">
              <div className="w-24 h-24 bg-gradient-to-r from-pink-500 to-pink-600 rounded-full mx-auto mb-4 flex items-center justify-center">
                <Heart className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Hospitality Team</h3>
              <p className="text-gray-300 text-sm">Dedicated professionals ensuring perfection</p>
            </div>
            <div className="feature-card text-center">
              <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full mx-auto mb-4 flex items-center justify-center">
                <Award className="w-12 h-12 text-white" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Support Staff</h3>
              <p className="text-gray-300 text-sm">Behind-the-scenes heroes making magic happen</p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="feature-card p-12 text-center">
            <h2 className="text-4xl font-bold text-white mb-6">Ready to Create Your Royal Celebration?</h2>
            <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto">
              Let's make your special day truly unforgettable. Contact our team to start planning your dream event.
            </p>
            <div className="flex justify-center space-x-6">
              <a href="/branches" className="btn-primary text-xl px-8 py-4">Book Now</a>
              <a href="/contact" className="btn-secondary text-xl px-8 py-4">Contact Us</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
