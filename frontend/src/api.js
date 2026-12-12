
const API_URL = import.meta.env.VITE_API_URL;

export const checkBackend = async () => {
  try {
    const response = await fetch(`${API_URL}/api/health`);

    if (!response.ok) {
      throw new Error('Backend connection failed');
    }

    return await response.json();
  } catch (error) {
    console.error('API Error:', error);
    return {
      success: false,
      message: 'Unable to connect to backend'
    };
  }
};
