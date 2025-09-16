import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    
    const errorMessage = error.response?.data?.message || error.message || 'An error occurred';
    return Promise.reject(new Error(errorMessage));
  }
);

// Authentication API
export const authAPI = {
  register: async (userData) => {
    const response = await api.post('/auth/register/tourist', userData);
    if (response.success && response.token) {
      localStorage.setItem('authToken', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
    }
    return response;
  },

  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    if (response.success && response.token) {
      localStorage.setItem('authToken', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
    }
    return response;
  },

  logout: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  },

  verifyToken: async () => {
    return await api.get('/auth/verify-token');
  },

  forgotPassword: async (email) => {
    return await api.post('/auth/forgot-password', { email });
  },

  resetPassword: async (token, password) => {
    return await api.post('/auth/reset-password', { token, password });
  },
};

// User API
export const userAPI = {
  getProfile: async () => {
    return await api.get('/users/profile');
  },

  updateProfile: async (profileData) => {
    return await api.put('/users/profile', profileData);
  },

  updateLocation: async (locationData) => {
    return await api.put('/users/location', locationData);
  },

  getNearbyUsers: async (radius = 5000) => {
    return await api.get(`/users/nearby?radius=${radius}`);
  },

  addTravelPlan: async (travelPlan) => {
    return await api.post('/users/travel-plan', travelPlan);
  },

  getStats: async () => {
    return await api.get('/users/stats');
  },
};

// Alert API
export const alertAPI = {
  getAlerts: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/alerts?${queryString}`);
  },

  createAlert: async (alertData) => {
    return await api.post('/alerts', alertData);
  },

  getAlert: async (id) => {
    return await api.get(`/alerts/${id}`);
  },

  updateAlertStatus: async (id, status, notes) => {
    return await api.put(`/alerts/${id}/status`, { status, notes });
  },

  getNearbyAlerts: async (lat, lng, radius = 5000) => {
    return await api.get(`/alerts/nearby/${lat}/${lng}?radius=${radius}`);
  },

  getAlertStats: async () => {
    return await api.get('/alerts/stats/dashboard');
  },
};

// Emergency API
export const emergencyAPI = {
  createSOSAlert: async (sosData) => {
    return await api.post('/emergency/sos', sosData);
  },

  getEmergencyContacts: async () => {
    return await api.get('/emergency/contacts');
  },

  getNearbyHospitals: async (lat, lng, radius = 10000) => {
    return await api.get(`/emergency/nearby-hospitals?lat=${lat}&lng=${lng}&radius=${radius}`);
  },

  getSafeZones: async (lat, lng, radius = 5000) => {
    return await api.get(`/emergency/safe-zones?lat=${lat}&lng=${lng}&radius=${radius}`);
  },
};

// Location API
export const locationAPI = {
  trackUser: async (userId, days = 7) => {
    return await api.get(`/locations/track/${userId}?days=${days}`);
  },

  getSafeRoutes: async (fromLat, fromLng, toLat, toLng) => {
    return await api.get(`/locations/safe-routes?fromLat=${fromLat}&fromLng=${fromLng}&toLat=${toLat}&toLng=${toLng}`);
  },

  getPointsOfInterest: async (lat, lng, radius = 5000, category) => {
    const params = { lat, lng, radius };
    if (category) params.category = category;
    const queryString = new URLSearchParams(params).toString();
    return await api.get(`/locations/points-of-interest?${queryString}`);
  },
};

// Geolocation utilities
export const geolocationAPI = {
  getCurrentPosition: () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: position.timestamp,
          });
        },
        (error) => {
          let message = 'Unable to retrieve location';
          switch (error.code) {
            case error.PERMISSION_DENIED:
              message = 'Location access denied by user';
              break;
            case error.POSITION_UNAVAILABLE:
              message = 'Location information unavailable';
              break;
            case error.TIMEOUT:
              message = 'Location request timed out';
              break;
          }
          reject(new Error(message));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000,
        }
      );
    });
  },

  watchPosition: (callback, errorCallback) => {
    if (!navigator.geolocation) {
      errorCallback(new Error('Geolocation is not supported'));
      return null;
    }

    return navigator.geolocation.watchPosition(
      (position) => {
        callback({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp,
        });
      },
      errorCallback,
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  },

  clearWatch: (watchId) => {
    if (watchId && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchId);
    }
  },
};

export default api;
