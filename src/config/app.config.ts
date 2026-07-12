/**
 * Application config declarations.
 * 
 * Future responsibilities:
 * - Define specific Configuration Token names.
 * - Map specific App configuration options/interfaces.
 * - Register namespaced configuration objects for easier injection.
 */
export const AppConfig = {
  environment: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  version: '1.0.0',
  apiPrefix: 'api/v1',
};
