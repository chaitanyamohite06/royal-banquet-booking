'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Heart, Gift, Briefcase, Calendar } from 'lucide-react';

interface GalleryImage {
  id: string;
  url: string;
  title: string;
  category: string;
  uploadedAt: string;
}

const celebrationCategories = [
  {
    id: 'weddings',
    title: 'Weddings',
    subtitle: 'Make your special day unforgettable',
    icon: Heart,
    color: 'from-pink-500 to-rose-600'
  },
  {
    id: 'birthdays', 
    title: 'Birthdays',
    subtitle: 'Celebrate in royal style',
    icon: Gift,
    color: 'from-purple-500 to-violet-600'
  },
  {
    id: 'corporate',
    title: 'Corporate', 
    subtitle: 'Professional events & conferences',
    icon: Briefcase,
    color: 'from-blue-500 to-indigo-600'
  },
  {
    id: 'anniversary',
    title: 'Anniversary',
    subtitle: 'Celebrate your milestones',
    icon: Calendar,
    color: 'from-amber-500 to-orange-600'
  }
];

export default function GalleryPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryFromUrl = searchParams.get('category') as string;
  const [selectedCategory, setSelectedCategory] = useState(categoryFromUrl || 'weddings');
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchGalleryImages = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(`http://localhost:4000/api/upload/images/${selectedCategory}`);
        
        if (response.ok) {
          const images = await response.json();
          setGalleryImages(images);
        } else {
          // Show empty state if no images found
          setGalleryImages([]);
        }
      } catch (error) {
        console.error('Failed to fetch gallery images:', error);
        // Show empty state on error
        setGalleryImages([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchGalleryImages();
  }, [selectedCategory]);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="nav-royal sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <h1 className="text-2xl sm:text-3xl font-bold text-white">Celebration Gallery</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Category Selection */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {celebrationCategories.map((category) => {
            const Icon = category.icon;
            return (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`card p-6 text-left transition-all duration-300 hover:scale-105 ${
                  selectedCategory === category.id 
                    ? 'ring-2 ring-amber-400 shadow-lg' 
                    : 'hover:shadow-md'
                }`}
              >
                <div className={`inline-flex p-3 rounded-lg bg-gradient-to-r ${category.color} mb-4`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">{category.title}</h3>
                <p className="text-purple-200 text-sm">{category.subtitle}</p>
              </button>
            );
          })}
        </div>

        {/* Gallery Grid */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-6 capitalize">
            {selectedCategory} Gallery
          </h2>
          
          {isLoading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="aspect-square bg-purple-800 rounded-lg animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-8">
              {galleryImages.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-24 h-24 bg-purple-100 rounded-full mx-auto mb-6 flex items-center justify-center">
                    <svg className="w-12 h-12 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-semibold text-white mb-4">No Images Yet</h3>
                  <p className="text-purple-200 text-lg mb-8">
                    No {selectedCategory} images have been uploaded yet.
                  </p>
                  <p className="text-purple-300 text-sm">
                    Images will appear here once they are uploaded by the admin.
                  </p>
                </div>
              ) : (
                galleryImages.map((image) => (
                  <div key={image.id} className="relative w-full">
                    <img
                      src={image.url}
                      alt={image.title}
                      className="w-full h-[500px] lg:h-[600px] object-cover rounded-lg"
                      onError={(e: any) => {
                        (e.target as HTMLImageElement).src = 'https://res.cloudinary.com/ducjccoes/image/upload/w_800,h_600,c_fill,q_auto/f_auto/sample';
                      }}
                    />
                    
                    {/* Image Info Overlay */}
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                      <h3 className="text-white font-bold text-lg mb-2">{image.title}</h3>
                      <p className="text-purple-200 text-sm">
                        {new Date(image.uploadedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Image Count and Info */}
        <div className="text-center py-8">
          <p className="text-purple-200">
            Showing {galleryImages.length} images in <span className="text-white font-semibold capitalize">{selectedCategory}</span> category
          </p>
          <p className="text-purple-300 text-sm mt-2">
            Contact us to book your special celebration at Royal Banquet Halls
          </p>
        </div>
      </div>
    </div>
  );
}
