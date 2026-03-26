const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export const api = {
  // Auth endpoints
  login: `${API_BASE_URL}/api/auth/login`,
  register: `${API_BASE_URL}/api/auth/register`,
  sendOtp: `${API_BASE_URL}/api/auth/send-otp`,
  verifyOtp: `${API_BASE_URL}/api/auth/verify-otp`,
  forgotPassword: `${API_BASE_URL}/api/auth/forgot-password`,
  
  // Branches
  getBranches: `${API_BASE_URL}/api/branches`,
  getBranch: (id: string) => `${API_BASE_URL}/api/branches/${id}`,
  
  // Bookings
  getBookings: `${API_BASE_URL}/api/bookings`,
  createBooking: `${API_BASE_URL}/api/bookings`,
  updateBooking: (id: string) => `${API_BASE_URL}/api/bookings/${id}`,
  
  // Upload
  uploadImage: `${API_BASE_URL}/api/upload/single`,
  getImages: (category: string) => `${API_BASE_URL}/api/upload/images/${category}`,
  deleteImage: (publicId: string) => `${API_BASE_URL}/api/upload/${publicId}`,
  
  // Users
  getUsers: `${API_BASE_URL}/api/users`,
  getUser: (id: string) => `${API_BASE_URL}/api/users/${id}`,
  updateUser: (id: string) => `${API_BASE_URL}/api/users/${id}`,
  deleteUser: (id: string) => `${API_BASE_URL}/api/users/${id}`,
  
  // Availability
  checkAvailability: `${API_BASE_URL}/api/availability/check`
};
