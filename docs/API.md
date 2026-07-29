# CloudVault AI API Documentation

## Base URL
```
http://localhost:4000/api/v1
```

## Authentication

### Register
```
POST /auth/register
Body: { email, password, name }
Response: { success, data: { user, accessToken } }
```

### Login
```
POST /auth/login
Body: { email, password }
Response: { success, data: { user, accessToken } }
```

### Refresh Token
```
POST /auth/refresh
Body: { refreshToken } (or cookie)
Response: { success, data: { accessToken } }
```

### Logout
```
POST /auth/logout
Headers: Authorization: Bearer <token>
```

## Files

### Upload File
```
POST /files/upload
Headers: Authorization: Bearer <token>
Body: FormData with file
Query: ?folderId=xxx&category=images
```

### Get Files
```
GET /files
Headers: Authorization: Bearer <token>
Query: ?folderId=xxx&page=1&limit=20&sort=createdAt&order=desc
```

### Get File
```
GET /files/:id
Headers: Authorization: Bearer <token>
```

### Update File
```
PATCH /files/:id
Headers: Authorization: Bearer <token>
Body: { name, favorite, category, tags }
```

### Delete File
```
DELETE /files/:id
Headers: Authorization: Bearer <token>
```

## Folders

### Create Folder
```
POST /folders
Headers: Authorization: Bearer <token>
Body: { name, parentId?, color? }
```

### Get Folders
```
GET /folders
Headers: Authorization: Bearer <token>
Query: ?parentId=xxx
```

### Update Folder
```
PATCH /folders/:id
Headers: Authorization: Bearer <token>
Body: { name, color, favorite }
```

### Delete Folder
```
DELETE /folders/:id
Headers: Authorization: Bearer <token>
```

## Search

### Search Files
```
GET /search
Headers: Authorization: Bearer <token>
Query: ?q=query&type=image&dateFrom=xxx&dateTo=xxx&minSize=xxx&maxSize=xxx
```

### AI Search
```
POST /search/ai
Headers: Authorization: Bearer <token>
Body: { query: "photos from university" }
```

## Analytics

### Get Storage Overview
```
GET /analytics/storage
Headers: Authorization: Bearer <token>
```

### Get Upload Statistics
```
GET /analytics/uploads
Headers: Authorization: Bearer <token>
Query: ?period=7d|30d|90d|1y
```

### Get Category Distribution
```
GET /analytics/categories
Headers: Authorization: Bearer <token>
```

## Response Format
```typescript
// Success
{
  success: true,
  data: T,
  message?: string,
  meta?: { page, limit, total }
}

// Error
{
  success: false,
  error: string,
  details?: any
}
```

