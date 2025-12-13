# API Documentation - Ultimate Security Testing Dashboard

**Base URL:** `http://localhost:1005/api`  
**Version:** 2.0.0  
**Last Updated:** December 8, 2025

---

## 📋 Table of Contents

1. [Authentication](#authentication)
2. [Health & Status](#health--status)
3. [Tests](#tests)
4. [Analysis](#analysis)
5. [Reports](#reports)
6. [Monitoring](#monitoring)
7. [Comparison](#comparison)
8. [VPN](#vpn)
9. [Statistics](#statistics)
10. [Error Handling](#error-handling)

---

## 🔐 Authentication

### POST /api/auth/login
Login and get JWT token.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "role": "admin"
  }
}
```

### GET /api/auth/profile
Get current user profile.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": 1,
  "email": "user@example.com",
  "role": "admin",
  "createdAt": "2025-01-01T00:00:00.000Z"
}
```

### POST /api/auth/refresh
Refresh access token.

**Request:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

## 💚 Health & Status

### GET /api/health
Health check endpoint.

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-12-08T10:00:00.000Z",
  "uptime": 3600,
  "version": "2.0.0",
  "database": "connected"
}
```

---

## 🧪 Tests

### GET /api/tests
Get list of all available tests.

**Response:**
```json
{
  "tests": [
    {
      "id": "test-1",
      "name": "Basic Security Test",
      "category": "security",
      "description": "Basic security vulnerability scan",
      "status": "available"
    }
  ],
  "total": 67
}
```

### POST /api/run-test/:testId
Run a specific test.

**Request:**
```json
{
  "targetUrl": "https://example.com",
  "options": {
    "timeout": 30000
  }
}
```

**Response:**
```json
{
  "testId": "test-1",
  "status": "running",
  "startedAt": "2025-12-08T10:00:00.000Z"
}
```

### POST /api/run-all-tests
Run all available tests.

**Request:**
```json
{
  "targetUrl": "https://example.com",
  "categories": ["security", "performance"]
}
```

**Response:**
```json
{
  "status": "running",
  "totalTests": 67,
  "startedAt": "2025-12-08T10:00:00.000Z"
}
```

### GET /api/tests/:testId/result
Get test result.

**Response:**
```json
{
  "testId": "test-1",
  "status": "success",
  "result": {
    "passed": true,
    "duration": 1500,
    "output": "..."
  },
  "completedAt": "2025-12-08T10:00:15.000Z"
}
```

---

## 🔍 Analysis

### POST /api/analyze
Run comprehensive analysis on a URL.

**Request:**
```json
{
  "url": "https://example.com",
  "options": {
    "includeDNS": true,
    "includeSSL": true,
    "includePerformance": true,
    "includeSecurity": true
  }
}
```

**Response:**
```json
{
  "id": "analysis-123",
  "url": "https://example.com",
  "status": "running",
  "startedAt": "2025-12-08T10:00:00.000Z"
}
```

### GET /api/analyze/:id
Get analysis results.

**Response:**
```json
{
  "id": "analysis-123",
  "url": "https://example.com",
  "status": "success",
  "overallScore": 85,
  "dns": { ... },
  "ip": { ... },
  "ssl": { ... },
  "performance": { ... },
  "security": { ... },
  "completedAt": "2025-12-08T10:05:00.000Z"
}
```

---

## 📄 Reports

### GET /api/reports
Get list of all reports.

**Query Parameters:**
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)
- `status` - Filter by status (passed, failed, warning)
- `search` - Search by name or URL

**Response:**
```json
{
  "reports": [
    {
      "id": 1,
      "name": "Security Scan - example.com",
      "url": "https://example.com",
      "timestamp": "2025-12-08T10:00:00.000Z",
      "status": "passed",
      "score": 85,
      "passed": 52,
      "failed": 8,
      "warnings": 7
    }
  ],
  "total": 100,
  "page": 1,
  "limit": 10
}
```

### GET /api/reports/:id
Get specific report details.

**Response:**
```json
{
  "id": 1,
  "name": "Security Scan - example.com",
  "url": "https://example.com",
  "timestamp": "2025-12-08T10:00:00.000Z",
  "status": "passed",
  "score": 85,
  "passed": 52,
  "failed": 8,
  "warnings": 7,
  "data": { ... },
  "recommendations": [ ... ]
}
```

### POST /api/reports
Create a new report.

**Request:**
```json
{
  "name": "Security Scan - example.com",
  "url": "https://example.com",
  "data": { ... }
}
```

### DELETE /api/reports/:id
Delete a report.

**Response:**
```json
{
  "success": true,
  "message": "Report deleted successfully"
}
```

---

## 📊 Monitoring

### GET /api/monitoring/metrics
Get system metrics.

**Response:**
```json
{
  "metrics": {
    "cpu": {
      "usage": 45.5,
      "cores": 4
    },
    "memory": {
      "usagePercent": 62.3,
      "used": "4.98 GB",
      "total": "8 GB"
    },
    "uptime": "5d 12h",
    "platform": "linux",
    "network": {
      "bytesIn": 1024000,
      "bytesOut": 512000
    }
  },
  "timestamp": "2025-12-08T10:00:00.000Z"
}
```

### GET /api/monitoring/logs
Get activity logs.

**Query Parameters:**
- `type` - Filter by type (BACKEND, FRONTEND, TEST, SECURITY)
- `limit` - Number of logs (default: 50)

**Response:**
```json
{
  "logs": [
    {
      "id": 1,
      "timestamp": "2025-12-08T10:00:00.000Z",
      "type": "BACKEND",
      "action": "api_request",
      "details": {
        "duration": "150ms"
      }
    }
  ],
  "total": 100
}
```

---

## 🔄 Comparison

### GET /api/comparison/reports
Get reports for comparison.

**Response:**
```json
{
  "reports": [
    {
      "id": 1,
      "name": "Week 1",
      "timestamp": "2025-12-01T00:00:00.000Z",
      "score": 65
    }
  ]
}
```

### POST /api/comparison/compare
Compare two reports.

**Request:**
```json
{
  "report1Id": 1,
  "report2Id": 2
}
```

**Response:**
```json
{
  "report1": { ... },
  "report2": { ... },
  "changes": {
    "score": 7,
    "passed": 5,
    "failed": -3,
    "warnings": -2
  },
  "percentageChange": 10.8,
  "improvement": true,
  "recommendations": [ ... ]
}
```

---

## 🔒 VPN

### GET /api/vpn/status
Get VPN connection status.

**Response:**
```json
{
  "connected": false,
  "type": null,
  "ip": null
}
```

### POST /api/vpn/connect
Connect to VPN.

**Request:**
```json
{
  "type": "tor",
  "options": {}
}
```

**Response:**
```json
{
  "connected": true,
  "type": "tor",
  "ip": "127.0.0.1"
}
```

### POST /api/vpn/disconnect
Disconnect from VPN.

**Response:**
```json
{
  "connected": false,
  "message": "Disconnected successfully"
}
```

---

## 📈 Statistics

### GET /api/stats
Get dashboard statistics.

**Response:**
```json
{
  "totalTests": 67,
  "totalPassed": 45,
  "totalFailed": 12,
  "totalWarnings": 10,
  "totalReports": 100,
  "recentActivity": [ ... ]
}
```

---

## ❌ Error Handling

### Error Response Format

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": { ... },
    "timestamp": "2025-12-08T10:00:00.000Z"
  }
}
```

### HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `429` - Too Many Requests
- `500` - Internal Server Error
- `503` - Service Unavailable

### Common Error Codes

- `VALIDATION_ERROR` - Request validation failed
- `UNAUTHORIZED` - Authentication required
- `FORBIDDEN` - Insufficient permissions
- `NOT_FOUND` - Resource not found
- `RATE_LIMIT_EXCEEDED` - Too many requests
- `DATABASE_ERROR` - Database operation failed
- `TEST_FAILED` - Test execution failed

---

## 🔒 Security

### Authentication
- JWT tokens required for protected endpoints
- Tokens expire after 24 hours
- Refresh tokens available

### Rate Limiting
- 100 requests per 15 minutes per IP
- Configurable via environment variables

### CORS
- Configured for specific origins
- Credentials supported

---

## 📝 Request/Response Examples

### cURL Examples

```bash
# Health check
curl http://localhost:1005/api/health

# Get tests
curl http://localhost:1005/api/tests

# Run test
curl -X POST http://localhost:1005/api/run-test/test-1 \
  -H "Content-Type: application/json" \
  -d '{"targetUrl": "https://example.com"}'

# Get reports
curl http://localhost:1005/api/reports?page=1&limit=10
```

---

## 🧪 Testing

### Test Endpoints

Use the test endpoints to verify API functionality:

```bash
# Run API tests
npm run test

# Test specific endpoint
npm run test -- api/health.spec.js
```

---

## 📚 Additional Resources

- [Backend README](../README.md)
- [Database Schema](../database/schema.sql)
- [Error Handling](../middleware/error-handler.js)

---

*Last Updated: December 8, 2025*

