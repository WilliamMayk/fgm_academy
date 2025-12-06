// Replaced Base44 SDK with custom API client
import { apiClient } from './apiClient.js';

// Export as base44 for backward compatibility
export const base44 = apiClient;
