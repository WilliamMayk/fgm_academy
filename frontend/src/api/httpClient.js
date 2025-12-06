import { API_BASE_URL } from './config.js';

/**
 * HTTP Client for making API requests
 */
class HttpClient {
  constructor(baseURL) {
    this.baseURL = baseURL;
  }

  /**
   * Get authentication token from localStorage
   */
  getToken() {
    return localStorage.getItem('accessToken');
  }

  /**
   * Set authentication token in localStorage
   */
  setToken(token) {
    if (token) {
      localStorage.setItem('accessToken', token);
    } else {
      localStorage.removeItem('accessToken');
    }
  }

  /**
   * Get refresh token from localStorage
   */
  getRefreshToken() {
    return localStorage.getItem('refreshToken');
  }

  /**
   * Set refresh token in localStorage
   */
  setRefreshToken(token) {
    if (token) {
      localStorage.setItem('refreshToken', token);
    } else {
      localStorage.removeItem('refreshToken');
    }
  }

  /**
   * Build query string from object
   */
  buildQueryString(params) {
    if (!params || Object.keys(params).length === 0) return '';
    
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        if (Array.isArray(value)) {
          value.forEach(v => queryParams.append(key, v));
        } else {
          queryParams.append(key, value);
        }
      }
    });
    
    const queryString = queryParams.toString();
    return queryString ? `?${queryString}` : '';
  }

  /**
   * Make HTTP request
   * @param {string} endpoint - API endpoint
   * @param {object} options - Request options
   * @param {boolean} options.requireAuth - Whether this endpoint requires authentication (default: true)
   */
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const token = this.getToken();
    const requireAuth = options.requireAuth !== false; // Default to true for backward compatibility

    const config = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    };

    // Only add Authorization header if token exists
    // For public routes, we don't require auth, so don't add header if no token
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else if (requireAuth) {
      // If auth is required but no token, throw error immediately
      // This prevents unnecessary network requests
      throw new Error('Authentication required');
    }

    try {
      const response = await fetch(url, config);
      
      // Handle 401 Unauthorized
      if (response.status === 401) {
        // If this is a public route and we get 401, return empty data gracefully
        // Don't spam errors for public routes that don't require auth
        if (!requireAuth && !token) {
          // This is a public route called without token
          // Return empty data structure instead of throwing error
          return { success: true, data: [] };
        }
        
        // For protected routes, try to refresh token
        if (token) {
          const refreshed = await this.refreshToken();
          if (refreshed) {
            // Retry original request with new token
            config.headers.Authorization = `Bearer ${this.getToken()}`;
            const retryResponse = await fetch(url, config);
            return this.handleResponse(retryResponse);
          }
        }
        
        // Refresh failed or no token - clear auth and throw error
        this.clearAuth();
        const errorData = await response.json().catch(() => ({}));
        const error = new Error(errorData.error?.message || 'Authentication failed. Please login again.');
        error.status = 401;
        error.code = errorData.error?.code || 'AUTHENTICATION_ERROR';
        throw error;
      }

      return this.handleResponse(response);
    } catch (error) {
      // Don't wrap errors that are already properly formatted
      if (error.status || error.code) {
        throw error;
      }
      throw new Error(`Network error: ${error.message}`);
    }
  }

  /**
   * Handle response and parse JSON
   */
  async handleResponse(response) {
    const contentType = response.headers.get('content-type');
    
    if (!contentType || !contentType.includes('application/json')) {
      if (response.ok) {
        return { success: true, data: null };
      }
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (!response.ok) {
      const error = new Error(data.error?.message || 'Request failed');
      error.status = response.status;
      error.code = data.error?.code;
      throw error;
    }

    return data;
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshToken() {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      return false;
    }

    try {
      const response = await fetch(`${this.baseURL}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success && data.data) {
          this.setToken(data.data.accessToken);
          if (data.data.refreshToken) {
            this.setRefreshToken(data.data.refreshToken);
          }
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('Token refresh failed:', error);
      return false;
    }
  }

  /**
   * Clear authentication tokens
   */
  clearAuth() {
    this.setToken(null);
    this.setRefreshToken(null);
  }

  /**
   * GET request
   * @param {string} endpoint - API endpoint
   * @param {object} params - Query parameters
   * @param {boolean} requireAuth - Whether authentication is required (default: true)
   */
  async get(endpoint, params = {}, requireAuth = true) {
    const queryString = this.buildQueryString(params);
    return this.request(`${endpoint}${queryString}`, {
      method: 'GET',
      requireAuth,
    });
  }

  /**
   * POST request
   */
  async post(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * PUT request
   */
  async put(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * PATCH request
   */
  async patch(endpoint, data = {}) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  }

  /**
   * DELETE request
   */
  async delete(endpoint) {
    return this.request(endpoint, {
      method: 'DELETE',
    });
  }

  /**
   * Upload file
   */
  async uploadFile(endpoint, file, additionalData = {}) {
    const formData = new FormData();
    formData.append('file', file);
    
    Object.entries(additionalData).forEach(([key, value]) => {
      formData.append(key, value);
    });

    const token = this.getToken();
    const url = `${this.baseURL}${endpoint}`;

    const config = {
      method: 'POST',
      headers: {},
      body: formData,
    };

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, config);
      return this.handleResponse(response);
    } catch (error) {
      throw new Error(`Upload error: ${error.message}`);
    }
  }
}

// Create singleton instance
export const httpClient = new HttpClient(API_BASE_URL);

