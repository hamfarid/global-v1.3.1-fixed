# Integration Guide - Frontend & Backend

**Complete guide for integrating frontend with the new backend API**

---

## 🔗 API Integration

### Base Configuration

The frontend API service is configured in `frontend/src/services/api.js`:

```javascript
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:1005/api'
```

### Authentication Flow

#### 1. Login
```javascript
// POST /api/auth/login
const response = await api.post('/auth/login', {
  email: 'user@example.com',
  password: 'password123'
})

// Response:
{
  success: true,
  accessToken: '...',
  refreshToken: '...',
  user: { id, email, name, role }
}
```

#### 2. Store Tokens
```javascript
// Store in localStorage or Pinia store
localStorage.setItem('accessToken', response.data.accessToken)
localStorage.setItem('refreshToken', response.data.refreshToken)
```

#### 3. Add to Requests
```javascript
// In api.js interceptor
config.headers.Authorization = `Bearer ${accessToken}`
```

#### 4. Refresh Token
```javascript
// POST /api/auth/refresh
const response = await api.post('/auth/refresh', {
  refreshToken: storedRefreshToken
})
```

---

## 🔄 Frontend Updates Needed

### 1. Update API Service

Update `frontend/src/services/api.js` to use new endpoints:

```javascript
// Authentication
login(email, password) {
  return this.post('/auth/login', { email, password })
}

register(userData) {
  return this.post('/auth/register', userData)
}

refreshToken(refreshToken) {
  return this.post('/auth/refresh', { refreshToken })
}

logout(refreshToken) {
  return this.post('/auth/logout', { refreshToken })
}

getCurrentUser() {
  return this.get('/auth/me')
}

// User Management
getUsers(params) {
  return this.get('/users', { params })
}

getUser(id) {
  return this.get(`/users/${id}`)
}

updateUser(id, data) {
  return this.put(`/users/${id}`, data)
}
```

### 2. Update Auth Store

Create or update `frontend/src/stores/auth.js`:

```javascript
import { defineStore } from 'pinia'
import api from '@/services/api'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    accessToken: null,
    refreshToken: null,
    isAuthenticated: false
  }),

  actions: {
    async login(email, password) {
      const response = await api.login(email, password)
      this.accessToken = response.data.accessToken
      this.refreshToken = response.data.refreshToken
      this.user = response.data.user
      this.isAuthenticated = true
      
      // Store in localStorage
      localStorage.setItem('accessToken', this.accessToken)
      localStorage.setItem('refreshToken', this.refreshToken)
    },

    async logout() {
      if (this.refreshToken) {
        await api.logout(this.refreshToken)
      }
      
      this.user = null
      this.accessToken = null
      this.refreshToken = null
      this.isAuthenticated = false
      
      localStorage.removeItem('accessToken')
      localStorage.removeItem('refreshToken')
    },

    async refreshAccessToken() {
      if (!this.refreshToken) {
        throw new Error('No refresh token')
      }
      
      const response = await api.refreshToken(this.refreshToken)
      this.accessToken = response.data.accessToken
      this.refreshToken = response.data.refreshToken
      
      localStorage.setItem('accessToken', this.accessToken)
      localStorage.setItem('refreshToken', this.refreshToken)
    },

    async loadUser() {
      try {
        const response = await api.getCurrentUser()
        this.user = response.data.user
        this.isAuthenticated = true
      } catch (error) {
        this.logout()
      }
    }
  }
})
```

### 3. Update API Interceptor

Update `frontend/src/services/api.js` interceptors:

```javascript
// Request interceptor
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor
axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // Handle 401 Unauthorized
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      try {
        const refreshToken = localStorage.getItem('refreshToken')
        if (refreshToken) {
          const response = await axios.post('/api/auth/refresh', { refreshToken })
          const { accessToken } = response.data

          localStorage.setItem('accessToken', accessToken)
          originalRequest.headers.Authorization = `Bearer ${accessToken}`

          return axios(originalRequest)
        }
      } catch (refreshError) {
        // Refresh failed, logout
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        window.location.href = '/login'
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)
```

---

## 🧪 Testing Integration

### 1. Test Authentication

```bash
# Start backend
cd backend && npm run dev

# Start frontend
cd frontend && npm run dev

# Test login
curl -X POST http://localhost:1005/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"AdminPass123!"}'
```

### 2. Test Protected Routes

```bash
# Get token from login response
TOKEN="your-access-token"

# Test protected endpoint
curl http://localhost:1005/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

---

## 🔧 Environment Variables

### Backend (.env)
```env
NODE_ENV=development
PORT=1005
DATABASE_TYPE=sqlite
DATABASE_PATH=./database/test_results.db
JWT_SECRET=your-secret-key-min-32-chars
FRONTEND_URL=http://localhost:1051
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:1005/api
VITE_APP_NAME=Ultimate Security Testing Dashboard
```

---

## 📋 Migration Checklist

- [ ] Update API service with new endpoints
- [ ] Create/update auth store
- [ ] Update API interceptors
- [ ] Update login page to use new API
- [ ] Update registration page
- [ ] Add token refresh logic
- [ ] Update protected routes
- [ ] Test authentication flow
- [ ] Test token refresh
- [ ] Test logout
- [ ] Update error handling

---

## 🚀 Quick Start

1. **Setup Backend**
   ```bash
   cd backend
   npm install
   npm run db:init
   npm run db:create-admin
   npm run dev
   ```

2. **Setup Frontend**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

3. **Access Application**
   - Frontend: http://localhost:1051
   - Backend: http://localhost:1005

---

## 📚 API Endpoints Reference

### Authentication
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user
- `POST /api/auth/forgot-password` - Request reset
- `POST /api/auth/reset-password` - Reset password
- `POST /api/auth/change-password` - Change password

### Users
- `GET /api/users` - List users (admin)
- `GET /api/users/:id` - Get user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user (admin)

---

*Last Updated: December 8, 2025*

