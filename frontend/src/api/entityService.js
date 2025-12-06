import { httpClient } from './httpClient.js';

/**
 * Generic Entity Service
 * Mimics base44.entities.EntityName interface
 */
class EntityService {
  constructor(entityName, apiPath) {
    this.entityName = entityName;
    this.apiPath = apiPath || `/${entityName.toLowerCase()}s`;
  }

  /**
   * List all entities
   * @param {string} sort - Sort order (e.g., '-created_date')
   * @param {number} limit - Limit results
   * @param {boolean} requireAuth - Whether authentication is required (default: true)
   */
  async list(sort = null, limit = null, requireAuth = true) {
    try {
      const params = {};
      if (sort) {
        // Parse sort string like '-created_date' to { sortBy: 'created_date', sortOrder: 'desc' }
        const isDesc = sort.startsWith('-');
        const sortField = isDesc ? sort.substring(1) : sort;
        params.sortBy = sortField;
        params.sortOrder = isDesc ? 'desc' : 'asc';
      }
      if (limit) {
        params.limit = limit;
      }

      const response = await httpClient.get(this.apiPath, params, requireAuth);
      return response.data.items || response.data || [];
    } catch (error) {
      // For public routes, return empty array instead of throwing
      if (!requireAuth && (error.status === 401 || error.code === 'AUTHENTICATION_ERROR')) {
        return [];
      }
      throw new Error(`Failed to list ${this.entityName}: ${error.message}`);
    }
  }

  /**
   * Filter entities
   * @param {object} filters - Filter criteria
   * @param {string} sort - Sort order
   * @param {number} limit - Limit results
   * @param {boolean} requireAuth - Whether authentication is required (default: true)
   */
  async filter(filters = {}, sort = null, limit = null, requireAuth = true) {
    try {
      const params = { ...filters };
      
      if (sort) {
        const isDesc = sort.startsWith('-');
        const sortField = isDesc ? sort.substring(1) : sort;
        params.sortBy = sortField;
        params.sortOrder = isDesc ? 'desc' : 'asc';
      }
      
      if (limit) {
        params.limit = limit;
      }

      const response = await httpClient.get(this.apiPath, params, requireAuth);
      return response.data.items || response.data || [];
    } catch (error) {
      // For public routes, return empty array instead of throwing
      if (!requireAuth && (error.status === 401 || error.code === 'AUTHENTICATION_ERROR')) {
        return [];
      }
      throw new Error(`Failed to filter ${this.entityName}: ${error.message}`);
    }
  }

  /**
   * Get entity by ID
   */
  async get(id) {
    try {
      const response = await httpClient.get(`${this.apiPath}/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to get ${this.entityName}: ${error.message}`);
    }
  }

  /**
   * Create new entity
   */
  async create(data) {
    try {
      const response = await httpClient.post(this.apiPath, data);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to create ${this.entityName}: ${error.message}`);
    }
  }

  /**
   * Update entity
   */
  async update(id, data) {
    try {
      const response = await httpClient.put(`${this.apiPath}/${id}`, data);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to update ${this.entityName}: ${error.message}`);
    }
  }

  /**
   * Delete entity
   */
  async delete(id) {
    try {
      const response = await httpClient.delete(`${this.apiPath}/${id}`);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to delete ${this.entityName}: ${error.message}`);
    }
  }
}

/**
 * User Entity Service (special handling for auth endpoints)
 */
class UserService extends EntityService {
  constructor() {
    super('User', '/users');
  }

  /**
   * List all users (admin only)
   */
  async list(sort = null, limit = null) {
    return super.list(sort, limit);
  }

  /**
   * Filter users
   */
  async filter(filters = {}, sort = null, limit = null) {
    return super.filter(filters, sort, limit);
  }

  /**
   * Get user by ID
   */
  async get(id) {
    return super.get(id);
  }

  /**
   * Update user
   */
  async update(id, data) {
    return super.update(id, data);
  }

  /**
   * Delete user
   */
  async delete(id) {
    return super.delete(id);
  }
}

export { EntityService, UserService };

