const API_BASE_URL = 'http://localhost:3000/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    // Add auth token if available
    const token = await this.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  async getToken() {
    // This should be implemented to get token from storage/context
    // For now, return null
    return null;
  }

  // Auth endpoints
  async login(identifier, password, role) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password, role }),
    });
  }

  async register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async getUser(userId) {
    return this.request(`/auth/user/${userId}`);
  }

  async getCurrentUser() {
    return this.request('/auth/me');
  }

  // Listing endpoints
  async getListings(filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    const endpoint = queryParams ? `/properties?${queryParams}` : '/properties';
    return this.request(endpoint);
  }

  async getListing(listingId) {
    return this.request(`/properties/${listingId}`);
  }

  async createListing(listingData) {
    return this.request('/properties', {
      method: 'POST',
      body: JSON.stringify(listingData),
    });
  }

  async updateListing(listingId, listingData) {
    return this.request(`/properties/${listingId}`, {
      method: 'PUT',
      body: JSON.stringify(listingData),
    });
  }

  async deleteListing(listingId) {
    return this.request(`/properties/${listingId}`, {
      method: 'DELETE',
    });
  }

  async getLandlordListings() {
    return this.request('/properties/landlord/my-listings');
  }

  // Favorites endpoints
  async getFavorites() {
    return this.request('/favorites');
  }

  async addToFavorites(listingId) {
    return this.request('/favorites', {
      method: 'POST',
      body: JSON.stringify({ listingId }),
    });
  }

  async removeFromFavorites(listingId) {
    return this.request(`/favorites/${listingId}`, {
      method: 'DELETE',
    });
  }

  // Message endpoints
  async getConversations() {
    return this.request('/messages/conversations');
  }

  async getConversation(conversationId) {
    return this.request(`/messages/conversations/${conversationId}`);
  }

  async sendMessage(messageData) {
    return this.request('/messages', {
      method: 'POST',
      body: JSON.stringify(messageData),
    });
  }

  async findOrCreateConversation(otherUserId) {
    return this.request('/messages/conversation/find', {
      method: 'POST',
      body: JSON.stringify({ otherUserId }),
    });
  }

  async getUnreadCount() {
    return this.request('/messages/unread-count');
  }

  // Image upload
  async uploadImage(formData) {
    const token = await this.getToken();
    return fetch(`${this.baseURL}/images/upload`, {
      method: 'POST',
      body: formData,
      headers: {
        Authorization: token ? `Bearer ${token}` : undefined,
      },
    }).then(res => res.json());
  }

  async uploadListingImages(listingId, formData) {
    const token = await this.getToken();
    return fetch(`${this.baseURL}/images/listing/${listingId}`, {
      method: 'POST',
      body: formData,
      headers: {
        Authorization: token ? `Bearer ${token}` : undefined,
      },
    }).then(res => res.json());
  }

  // Admin endpoints
  async reportListing(listingId, reason) {
    return this.request(`/admin/listings/${listingId}/report`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    });
  }

  async getAllReports() {
    return this.request('/admin/reports');
  }

  async getAllUsers() {
    return this.request('/admin/users');
  }

  async suspendUser(userId) {
    return this.request(`/admin/users/${userId}/suspend`, {
      method: 'PUT',
    });
  }

  async banUser(userId) {
    return this.request(`/admin/users/${userId}/ban`, {
      method: 'PUT',
    });
  }

  async deleteListingAdmin(listingId) {
    return this.request(`/admin/listings/${listingId}`, {
      method: 'DELETE',
    });
  }
}

export default new ApiService();