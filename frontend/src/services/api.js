/**
 * API Service wrapper for backend communication.
 * All requests use credentials: "include" to ensure JWT cookies are passed correctly.
 */

// Use Render URL in production, and local proxy '/api' in development
const API_BASE = import.meta.env.MODE === 'production' 
  ? 'https://melostream-project1.onrender.com/api' 
  : '/api';

/**
 * Custom error class for API failures
 */
export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data;
    this.name = 'ApiError';
  }
}

/**
 * Helper to process fetch responses
 */
async function handleResponse(response) {
  let data = null;
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = { message: await response.text() };
  }

  if (!response.ok) {
    throw new ApiError(
      data.message || data.error || `HTTP error! Status: ${response.status}`,
      response.status,
      data
    );
  }
  return data;
}

/**
 * Authentication endpoints
 */
export const authApi = {
  /**
   * Register a new user
   * @param {Object} credentials - { username, email, password, role }
   */
  async register({ username, email, password, role }) {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, email, password, role }),
    });
    return handleResponse(response);
  },

  /**
   * Log in an existing user
   * @param {Object} credentials - { username, password } (backend handles username or email)
   */
  async login({ usernameOrEmail, password }) {
    // Determine if the input is an email to match backend expectancy
    const isEmail = usernameOrEmail.includes('@');
    const body = {
      password,
      [isEmail ? 'email' : 'username']: usernameOrEmail,
    };

    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
    return handleResponse(response);
  },

  /**
   * Log out the user
   */
  async logout() {
    const response = await fetch(`${API_BASE}/auth/logout`, {
      method: 'GET',
      credentials: 'include',
    });
    return handleResponse(response);
  }
};

/**
 * Music endpoints
 */
export const musicApi = {
  /**
   * Upload a new music file (only for artists)
   * @param {File} file - Audio file
   * @param {string} title - Title of the music
   */
  async upload(file, title) {
    const formData = new FormData();
    formData.append('music', file);
    formData.append('title', title);

    const response = await fetch(`${API_BASE}/music/upload`, {
      method: 'POST',
      credentials: 'include',
      // Note: Do not set Content-Type header when sending FormData,
      // browser will set it automatically with boundary.
      body: formData,
    });
    return handleResponse(response);
  },

  /**
   * Future-proof: fetch all music (simulate GET /api/music)
   * We expect this call to fail with 404/451/etc. because backend doesn't implement it yet,
   * but we code it so it integrates immediately when backend is updated.
   */
  async getAllMusic() {
    const response = await fetch(`${API_BASE}/music`, {
      method: 'GET',
      credentials: 'include',
    });
    return handleResponse(response);
  },

  /**
   * Create an album with a title and list of track IDs
   * @param {string} title - Album title
   * @param {string[]} musics - Array of track IDs
   */
  async createAlbum(title, musics) {
    const response = await fetch(`${API_BASE}/music/create-album`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title, musics }),
    });
    return handleResponse(response);
  },

  /**
   * Fetch all albums
   */
  async getAllAlbums() {
    const response = await fetch(`${API_BASE}/music/get-albums`, {
      method: 'GET',
      credentials: 'include',
    });
    return handleResponse(response);
  },

  /**
   * Fetch a specific album by its ID
   * @param {string} albumId - Album ID
   */
  async getAlbumById(albumId) {
    const response = await fetch(`${API_BASE}/music/get-album/${albumId}`, {
      method: 'GET',
      credentials: 'include',
    });
    return handleResponse(response);
  }
};
