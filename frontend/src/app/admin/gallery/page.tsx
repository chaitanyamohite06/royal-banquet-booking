'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Upload, Plus, Edit2, Trash2, Heart, Gift, Briefcase, Calendar, Image as ImageIcon, X } from 'lucide-react';
import SmartLogo from '../../../components/SmartLogo';

interface GalleryImage {
  id: string;
  url: string;
  title: string;
  category: string;
  uploadedAt: string;
  public_id?: string;
}

const categories = [
  { id: 'weddings', name: 'Weddings', icon: Heart, color: 'from-pink-500 to-rose-600' },
  { id: 'birthdays', name: 'Birthdays', icon: Gift, color: 'from-purple-500 to-violet-600' },
  { id: 'corporate', name: 'Corporate', icon: Briefcase, color: 'from-blue-500 to-indigo-600' },
  { id: 'anniversary', name: 'Anniversary', icon: Calendar, color: 'from-amber-500 to-orange-600' }
];

export default function AdminGallery() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('weddings');
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadTitle, setUploadTitle] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<FileList | null>(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
    
    fetchGalleryImages();
  }, [selectedCategory]);

  const fetchGalleryImages = async () => {
    try {
      const response = await fetch(`http://localhost:4000/api/upload/images/${selectedCategory}`);
      
      if (response.ok) {
        const images = await response.json();
        setGalleryImages(images);
      } else {
        // Fallback to empty array if no images found
        setGalleryImages([]);
      }
    } catch (error) {
      console.error('Failed to fetch gallery images:', error);
      // Fallback to empty array
      setGalleryImages([]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setSelectedFiles(e.target.files);
    }
  };

  const handleUpload = async () => {
    if (!selectedFiles || selectedFiles.length === 0 || !uploadTitle) {
      alert('Please select files and enter a title');
      return;
    }

    setIsUploading(true);
    
    try {
      const uploadPromises = Array.from(selectedFiles).map(async (file, index) => {
        const formData = new FormData();
        formData.append('image', file);
        formData.append('category', selectedCategory);
        
        const response = await fetch('http://localhost:4000/api/upload/single', {
          method: 'POST',
          body: formData
        });
        
        const result = await response.json();
        
        return {
          id: `${selectedCategory}-${Date.now()}-${index}`,
          url: result.url,
          title: `${uploadTitle} ${index + 1}`,
          category: selectedCategory,
          uploadedAt: new Date().toISOString(),
          public_id: result.public_id
        };
      });

      const newImages = await Promise.all(uploadPromises);
      
      // Refresh gallery from API to get real images
      await fetchGalleryImages();
      
      // Reset form
      setShowUploadModal(false);
      setUploadTitle('');
      setSelectedFiles(null);
      
      alert('Images uploaded successfully!');
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Failed to upload images');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (image: GalleryImage) => {
    if (!confirm('Are you sure you want to delete this image?')) return;

    try {
      // Delete from Cloudinary if public_id exists
      if (image.public_id) {
        await fetch(`http://localhost:4000/api/upload/${image.public_id}`, {
          method: 'DELETE'
        });
      }
      
      // Refresh gallery from API
      await fetchGalleryImages();
      alert('Image deleted successfully!');
    } catch (error) {
      console.error('Delete failed:', error);
      alert('Failed to delete image');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="nav-royal sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <SmartLogo />
              <h1 className="text-xl sm:text-2xl font-bold text-white">Image Gallery Management</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-300">Admin: {user?.name}</span>
              <button onClick={handleLogout} className="text-gray-600 hover:text-gray-900">
                <ArrowLeft className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Category Selection */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-6">Select Category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`card p-4 text-left transition-all duration-300 hover:scale-105 ${
                    selectedCategory === category.id ? 'ring-2 ring-amber-400' : ''
                  }`}
                >
                  <div className={`inline-flex p-2 rounded-lg bg-gradient-to-r ${category.color} mb-3`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">{category.name}</h3>
                </button>
              );
            })}
          </div>
        </div>

        {/* Upload Button and Gallery Grid */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white capitalize">
              {selectedCategory} Gallery ({galleryImages.length} images)
            </h2>
            <button
              onClick={() => setShowUploadModal(true)}
              className="flex items-center space-x-2 bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-lg transition-colors"
            >
              <Plus className="w-5 h-5" />
              <span>Upload Images</span>
            </button>
          </div>

          {/* Gallery Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {galleryImages.map((image) => (
              <div key={image.id} className="group relative overflow-hidden rounded-lg bg-purple-800 aspect-square">
                <img
                  src={image.url}
                  alt={image.title}
                  className="w-full h-full object-cover"
                  onError={(e: any) => {
                    (e.target as HTMLImageElement).src = 'https://res.cloudinary.com/ducjccoes/image/upload/w_800,h_600,c_fill,q_auto/f_auto/sample';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="absolute top-2 right-2 flex space-x-2">
                    <button
                      onClick={() => handleDelete(image)}
                      className="p-2 bg-red-500 hover:bg-red-600 rounded-full text-white transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="text-white font-semibold text-sm mb-1">{image.title}</h3>
                    <p className="text-purple-200 text-xs">
                      {new Date(image.uploadedAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-purple-900 rounded-lg p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-white">Upload Images</h3>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-gray-400 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-purple-200 mb-2">
                  Category: <span className="text-white capitalize">{selectedCategory}</span>
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-purple-200 mb-2">Title</label>
                <input
                  type="text"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  className="w-full px-4 py-2 bg-purple-800 border border-purple-700 rounded-lg text-white placeholder-purple-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  placeholder="Enter image title"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-purple-200 mb-2">Select Images</label>
                <div className="border-2 border-dashed border-purple-600 rounded-lg p-6 text-center">
                  <ImageIcon className="w-12 h-12 text-purple-400 mx-auto mb-3" />
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                    id="file-upload"
                  />
                  <label
                    htmlFor="file-upload"
                    className="cursor-pointer text-purple-200 hover:text-white transition-colors"
                  >
                    {selectedFiles ? `${selectedFiles.length} files selected` : 'Click to select images or drag and drop'}
                  </label>
                </div>
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={handleUpload}
                  disabled={isUploading}
                  className="flex-1 bg-amber-500 hover:bg-amber-600 disabled:bg-gray-600 text-white py-3 rounded-lg transition-colors"
                >
                  {isUploading ? 'Uploading...' : 'Upload Images'}
                </button>
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="flex-1 bg-purple-700 hover:bg-purple-600 text-white py-3 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
