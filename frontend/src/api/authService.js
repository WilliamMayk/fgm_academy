import { httpClient } from './httpClient.js';

/**
 * Authentication Service
 * Mimics base44.auth interface
 */
class AuthService {
  /**
   * Get current authenticated user
   * Returns null if not authenticated (doesn't throw error)
   */
  async me() {
    try {
      // Check if we have a token first
      if (!this.isAuthenticated()) {
        return null;
      }
      const response = await httpClient.get('/auth/me');
      return response.data.user;
    } catch (error) {
      // If authentication fails, return null instead of throwing
      // This allows components to handle unauthenticated state gracefully
      if (error.status === 401 || error.code === 'AUTHENTICATION_ERROR') {
        return null;
      }
      throw new Error(error.message || 'Failed to get current user');
    }
  }

  /**
   * Login user
   */
  async login(email, password) {
    try {
      const response = await httpClient.post('/auth/login', { email, password });
      if (response.success && response.data) {
        httpClient.setToken(response.data.accessToken);
        httpClient.setRefreshToken(response.data.refreshToken);
        return response.data.user;
      }
      throw new Error('Login failed');
    } catch (error) {
      throw new Error(error.message || 'Login failed');
    }
  }

  /**
   * Register new user
   */
  async register(email, password, fullName) {
    try {
      const response = await httpClient.post('/auth/register', {
        email,
        password,
        full_name: fullName,
      });
      if (response.success && response.data) {
        httpClient.setToken(response.data.accessToken);
        httpClient.setRefreshToken(response.data.refreshToken);
        return response.data.user;
      }
      throw new Error('Registration failed');
    } catch (error) {
      throw new Error(error.message || 'Registration failed');
    }
  }

  /**
   * Logout user
   */
  async logout() {
    try {
      await httpClient.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      httpClient.clearAuth();
    }
  }

  /**
   * Redirect to login page
   * Note: This triggers a login modal instead of redirecting
   * For backward compatibility, we store the return URL and trigger a custom event
   */
  redirectToLogin(returnUrl = null) {
    const currentUrl = returnUrl || window.location.href;
    // Store return URL in sessionStorage
    if (returnUrl) {
      sessionStorage.setItem('returnUrl', returnUrl);
    }
    
    // Check if URL contains signup parameter
    const isSignup = returnUrl?.includes('signup=true') || window.location.search.includes('signup=true');
    
    // Dispatch custom event to trigger login modal
    window.dispatchEvent(new CustomEvent('showLoginModal', { 
      detail: { mode: isSignup ? 'signup' : 'login' } 
    }));
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated() {
    return !!httpClient.getToken();
  }

  /**
   * Get stored token
   */
  getToken() {
    return httpClient.getToken();
  }
}

export const authService = new AuthService();

