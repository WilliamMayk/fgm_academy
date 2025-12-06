import { authService } from './authService.js';
import { EntityService, UserService } from './entityService.js';
import { httpClient } from './httpClient.js';

/**
 * Batch Service with public route support
 */
class BatchService extends EntityService {
  constructor() {
    super('Batch', '/batches');
  }

  /**
   * List all batches (protected route)
   */
  async list(sort = null, limit = null) {
    return super.list(sort, limit, true); // requireAuth = true
  }

  /**
   * Get active batches (public route)
   */
  async getActive(school = null) {
    try {
      const params = school ? { school } : {};
      const response = await httpClient.get('/batches/active', params, false); // requireAuth = false
      return response.data.batches || [];
    } catch (error) {
      // Return empty array for public routes if error
      return [];
    }
  }

  /**
   * Get batches by school (public route)
   */
  async getBySchool(school) {
    try {
      const response = await httpClient.get(`/batches/school/${school}`, {}, false); // requireAuth = false
      return response.data.batches || [];
    } catch (error) {
      return [];
    }
  }
}

/**
 * SiteSettings Service with public route support
 */
class SiteSettingsService extends EntityService {
  constructor() {
    super('SiteSettings', '/settings');
  }

  /**
   * List all settings (public route)
   */
  async list(sort = null, limit = null) {
    try {
      return await super.list(sort, limit, false); // requireAuth = false (public)
    } catch (error) {
      // Always return empty array for public routes on error
      return [];
    }
  }

  /**
   * Filter settings (public route)
   */
  async filter(filters = {}, sort = null, limit = null) {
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

      const response = await httpClient.get(this.apiPath, params, false); // requireAuth = false
      return response.data.items || response.data || [];
    } catch (error) {
      // Return empty array for public routes if error
      return [];
    }
  }
}

/**
 * Main API Client
 * Mimics base44 SDK interface
 */
class ApiClient {
  constructor() {
    // Authentication
    this.auth = authService;

    // Entities
    this.entities = {
      User: new UserService(),
      Application: new EntityService('Application', '/applications'),
      Batch: new BatchService(),
      Attendance: new EntityService('Attendance', '/attendance'),
      Examination: new EntityService('Examination', '/examinations'),
      ExamResult: new EntityService('ExamResult', '/exam-results'),
      Announcement: new EntityService('Announcement', '/announcements'),
      Message: new EntityService('Message', '/messages'),
      Resource: new EntityService('Resource', '/resources'),
      SiteSettings: new SiteSettingsService(),
      Asset: new EntityService('Asset', '/assets'),
    };

    // Integrations (file upload, etc.)
    this.integrations = {
      Core: {
        /**
         * Upload file
         * @param {object} options - { file: File }
         * @returns {Promise<{file_url: string}>}
         */
        UploadFile: async ({ file }) => {
          try {
            const response = await httpClient.uploadFile('/upload', file);
            // Backend returns file_url in response.data
            return {
              file_url: response.data.file_url || response.data.fileUrl || response.data.url,
            };
          } catch (error) {
            throw new Error(`File upload failed: ${error.message}`);
          }
        },

        /**
         * Upload private file (same as UploadFile for now)
         */
        UploadPrivateFile: async ({ file }) => {
          return this.integrations.Core.UploadFile({ file });
        },

        /**
         * Create file signed URL (not implemented yet)
         */
        CreateFileSignedUrl: async ({ fileUrl }) => {
          // For now, return the same URL
          return { signed_url: fileUrl };
        },

        /**
         * Extract data from uploaded file (not implemented yet)
         */
        ExtractDataFromUploadedFile: async ({ fileUrl }) => {
          throw new Error('ExtractDataFromUploadedFile not implemented');
        },

        /**
         * Generate image (not implemented yet)
         */
        GenerateImage: async ({ prompt }) => {
          throw new Error('GenerateImage not implemented');
        },

        /**
         * Send email (not implemented yet)
         */
        SendEmail: async ({ to, subject, body }) => {
          throw new Error('SendEmail not implemented');
        },

        /**
         * Invoke LLM (not implemented yet)
         */
        InvokeLLM: async ({ prompt }) => {
          throw new Error('InvokeLLM not implemented');
        },
      },
    };
  }
}

// Create singleton instance
export const apiClient = new ApiClient();

