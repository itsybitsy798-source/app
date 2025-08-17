
export const API_CONFIG = {
  DEV_BASE_URL: 'http://192.168.0.174:5020/api',
  
  PROD_BASE_URL: 'https://your-api-domain.com/api',
  
  TIMEOUT: 10000, 

  MAX_RETRIES: 3,
  RETRY_DELAY: 1000, 
};

export const getBaseURL = (): string => {
  return __DEV__ ? API_CONFIG.DEV_BASE_URL : API_CONFIG.PROD_BASE_URL;
};

export const getDefaultHeaders = () => ({
  'Content-Type': 'application/json',
  'Accept': 'application/json',
});

export const getAuthHeaders = (token: string) => ({
  ...getDefaultHeaders(),
  'Authorization': `Bearer ${token}`,
});