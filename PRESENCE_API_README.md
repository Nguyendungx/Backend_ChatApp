# Presence API Documentation

## Tổng quan
API Presence được sử dụng để quản lý trạng thái online/offline của người dùng trong ứng dụng chat. API sử dụng JWT token để xác thực người dùng.

## Base URL
```
http://localhost:5000/api/presence
```

## Authentication
Tất cả các API endpoints đều yêu cầu Bearer token authentication:
```
Authorization: Bearer <your-jwt-token>
```

Token phải chứa `userId` để xác định người dùng.

## Endpoints

### 1. Set Current User Online
**POST** `/api/presence/online`

Đánh dấu người dùng hiện tại (từ token) là online và cập nhật thời gian hoạt động cuối cùng.

**Headers:**
```
Authorization: Bearer <your-jwt-token>
```

**Response (200):**
```json
{
  "message": "User set online",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "userId": "507f1f77bcf86cd799439012",
      "isOnline": true,
      "lastActiveAt": "2024-01-01T12:00:00.000Z",
      "createdAt": "2024-01-01T12:00:00.000Z",
      "updatedAt": "2024-01-01T12:00:00.000Z"
    }
  ]
}
```

### 2. Set Current User Offline
**POST** `/api/presence/offline`

Đánh dấu người dùng hiện tại (từ token) là offline và cập nhật thời gian hoạt động cuối cùng.

**Headers:**
```
Authorization: Bearer <your-jwt-token>
```

**Response (200):**
```json
{
  "message": "User set offline",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "userId": "507f1f77bcf86cd799439012",
      "isOnline": false,
      "lastActiveAt": "2024-01-01T12:00:00.000Z",
      "createdAt": "2024-01-01T12:00:00.000Z",
      "updatedAt": "2024-01-01T12:00:00.000Z"
    }
  ]
}
```

### 3. Get Current User's Presence
**GET** `/api/presence/me`

Lấy trạng thái online/offline của người dùng hiện tại (từ token).

**Headers:**
```
Authorization: Bearer <your-jwt-token>
```

**Response (200):**
```json
{
  "message": "My presence fetched",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "userId": "507f1f77bcf86cd799439012",
      "isOnline": true,
      "lastActiveAt": "2024-01-01T12:00:00.000Z",
      "createdAt": "2024-01-01T12:00:00.000Z",
      "updatedAt": "2024-01-01T12:00:00.000Z"
    }
  ]
}
```

### 4. Get User Presence
**GET** `/api/presence/{userId}`

Lấy trạng thái online/offline của một người dùng cụ thể.

**Headers:**
```
Authorization: Bearer <your-jwt-token>
```

**Response (200):**
```json
{
  "message": "Presence fetched",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "userId": "507f1f77bcf86cd799439012",
      "isOnline": true,
      "lastActiveAt": "2024-01-01T12:00:00.000Z",
      "createdAt": "2024-01-01T12:00:00.000Z",
      "updatedAt": "2024-01-01T12:00:00.000Z"
    }
  ]
}
```

### 5. Get Bulk Presence
**GET** `/api/presence/bulk?userIds={userIds}`

Lấy trạng thái online/offline của nhiều người dùng cùng lúc.

**Headers:**
```
Authorization: Bearer <your-jwt-token>
```

**Query Parameters:**
- `userIds`: Danh sách user IDs được phân tách bằng dấu phẩy

**Example:**
```
GET /api/presence/bulk?userIds=507f1f77bcf86cd799439012,507f1f77bcf86cd799439013
```

**Response (200):**
```json
{
  "message": "Bulk presence fetched",
  "data": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "userId": "507f1f77bcf86cd799439012",
      "isOnline": true,
      "lastActiveAt": "2024-01-01T12:00:00.000Z",
      "createdAt": "2024-01-01T12:00:00.000Z",
      "updatedAt": "2024-01-01T12:00:00.000Z"
    },
    {
      "_id": "507f1f77bcf86cd799439014",
      "userId": "507f1f77bcf86cd799439013",
      "isOnline": false,
      "lastActiveAt": "2024-01-01T11:00:00.000Z",
      "createdAt": "2024-01-01T11:00:00.000Z",
      "updatedAt": "2024-01-01T11:00:00.000Z"
    }
  ]
}
```

## Error Responses

### 401 Unauthorized
```json
{
  "error": "Unauthorized",
  "message": "User ID not found in token"
}
```

### 404 Not Found
```json
{
  "error": "Presence not found",
  "message": "No presence record found for current user"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error",
  "message": "Failed to set user online status"
}
```

## Validation Rules

1. **Authentication**: Tất cả requests phải có Bearer token hợp lệ
2. **Token Content**: Token phải chứa `userId` để xác định người dùng
3. **User ID Format**: Khi truyền userId trong path/query, phải là MongoDB ObjectId hợp lệ (24 ký tự hex)

## Swagger Documentation

API documentation có sẵn tại:
```
http://localhost:5000/api-docs
```

## Usage Examples

### JavaScript/Node.js
```javascript
const axios = require('axios');

const API_BASE = 'http://localhost:5000/api/presence';
const TOKEN = 'your-jwt-token';

// Set current user online
async function setCurrentUserOnline() {
  try {
    const response = await axios.post(`${API_BASE}/online`, {}, {
      headers: {
        'Authorization': `Bearer ${TOKEN}`,
        'Content-Type': 'application/json'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error:', error.response.data);
  }
}

// Get current user's presence
async function getMyPresence() {
  try {
    const response = await axios.get(`${API_BASE}/me`, {
      headers: {
        'Authorization': `Bearer ${TOKEN}`
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error:', error.response.data);
  }
}

// Get specific user presence
async function getUserPresence(userId) {
  try {
    const response = await axios.get(`${API_BASE}/${userId}`, {
      headers: {
        'Authorization': `Bearer ${TOKEN}`
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error:', error.response.data);
  }
}

// Get bulk presence
async function getBulkPresence(userIds) {
  try {
    const response = await axios.get(`${API_BASE}/bulk`, {
      params: { userIds: userIds.join(',') },
      headers: {
        'Authorization': `Bearer ${TOKEN}`
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error:', error.response.data);
  }
}
```

### cURL Examples
```bash
# Set current user online
curl -X POST http://localhost:5000/api/presence/online \
  -H "Authorization: Bearer your-token" \
  -H "Content-Type: application/json"

# Get current user's presence
curl -X GET http://localhost:5000/api/presence/me \
  -H "Authorization: Bearer your-token"

# Get specific user presence
curl -X GET http://localhost:5000/api/presence/507f1f77bcf86cd799439012 \
  -H "Authorization: Bearer your-token"

# Get bulk presence
curl -X GET "http://localhost:5000/api/presence/bulk?userIds=507f1f77bcf86cd799439012,507f1f77bcf86cd799439013" \
  -H "Authorization: Bearer your-token"
```

## JWT Token Format

Token phải có format như sau:
```json
{
  "userId": "507f1f77bcf86cd799439012",
  "iat": 1640995200,
  "exp": 1641081600
}
```

## Database Schema

```javascript
{
  _id: ObjectId,
  userId: ObjectId,        // Reference to User
  isOnline: Boolean,       // Online status
  lastActiveAt: Date,      // Last active timestamp
  createdAt: Date,         // Record creation time
  updatedAt: Date          // Record update time
}
```

## Workflow

1. **User Login**: Người dùng đăng nhập và nhận JWT token
2. **Set Online**: Khi user vào app, gọi `/online` với token
3. **Set Offline**: Khi user thoát app, gọi `/offline` với token
4. **Check Status**: Sử dụng `/me` để kiểm tra trạng thái của mình
5. **Check Others**: Sử dụng `/{userId}` hoặc `/bulk` để kiểm tra trạng thái người khác
