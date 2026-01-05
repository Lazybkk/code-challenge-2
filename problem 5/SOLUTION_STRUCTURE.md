# Solution Structure Plan

## 🏗️ Project Setup

### 1. Initialize Project
```bash
npm init -y
npm install express
npm install -D typescript @types/express @types/node ts-node nodemon
npm install sqlite3  # or pg for PostgreSQL
npm install prisma @prisma/client  # ORM (recommended)
npm install zod  # Validation
npm install dotenv
npm install -D @types/node
```

### 2. TypeScript Configuration
- `tsconfig.json` with strict mode
- Source files in `src/`
- Build output to `dist/`

### 3. Database Choice
**Option A: SQLite** (Recommended for simplicity)
- File-based, no setup required
- Good for development/testing
- Easy to demonstrate
- Perfect for "simple database" requirement

**Option B: PostgreSQL**
- Production-ready
- Requires database server
- Better for real applications

## 📁 File Structure

```
problem5/
├── src/
│   ├── app.ts                 # Express app setup
│   ├── server.ts              # Server entry point
│   ├── config/
│   │   └── database.ts        # DB connection
│   ├── models/
│   │   └── Resource.ts        # Resource model/interface
│   ├── controllers/
│   │   └── resourceController.ts
│   ├── services/
│   │   └── resourceService.ts
│   ├── routes/
│   │   └── resourceRoutes.ts
│   ├── middleware/
│   │   ├── errorHandler.ts
│   │   └── validator.ts
│   └── types/
│       └── index.ts
├── prisma/
│   └── schema.prisma          # Database schema (if using Prisma)
├── tests/
│   └── resource.test.ts
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## 🔌 API Endpoints Specification

### Create Resource
```typescript
POST /api/resources
Content-Type: application/json

Request Body:
{
  "name": "string",
  "description": "string",  // optional
  ...
}

Response: 201 Created
{
  "id": 1,
  "name": "string",
  "description": "string",
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

### List Resources (with filters)
```typescript
GET /api/resources?page=1&limit=10&search=keyword&sort=name&order=asc

Query Parameters:
- page: number (default: 1)
- limit: number (default: 10, max: 100)
- search: string (search by name/description)
- sort: string (field to sort by, default: createdAt)
- order: 'asc' | 'desc' (default: desc)

Response: 200 OK
{
  "data": [...resources],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5
  }
}
```

### Get Resource Details
```typescript
GET /api/resources/:id

Response: 200 OK
{
  "id": 1,
  "name": "string",
  ...
}

Error: 404 Not Found
{
  "error": "Resource not found"
}
```

### Update Resource
```typescript
PUT /api/resources/:id
Content-Type: application/json

Request Body:
{
  "name": "string",  // optional fields
  "description": "string",
  ...
}

Response: 200 OK
{
  "id": 1,
  "name": "updated name",
  ...
}

Error: 404 Not Found
{
  "error": "Resource not found"
}
```

### Delete Resource
```typescript
DELETE /api/resources/:id

Response: 204 No Content

Error: 404 Not Found
{
  "error": "Resource not found"
}
```

## 🎯 Example Resource Types

### Option 1: Posts
```typescript
interface Post {
  id: number;
  title: string;
  content: string;
  author: string;
  createdAt: Date;
  updatedAt: Date;
}
```

### Option 2: Users
```typescript
interface User {
  id: number;
  name: string;
  email: string;
  age?: number;
  createdAt: Date;
  updatedAt: Date;
}
```

### Option 3: Products
```typescript
interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  createdAt: Date;
  updatedAt: Date;
}
```

## 🔧 Implementation Steps

1. **Setup Project**
   ```bash
   npm init -y
   npm install express typescript ts-node nodemon
   npm install -D @types/express @types/node
   ```

2. **Setup Database**
   - Install Prisma: `npm install prisma @prisma/client`
   - Initialize: `npx prisma init`
   - Create schema
   - Run migrations

3. **Create Express App**
   - Setup routes
   - Add middleware (error handling, validation)
   - Connect to database

4. **Implement CRUD**
   - Create controller functions
   - Add service layer for business logic
   - Wire up routes

5. **Add Filtering**
   - Parse query parameters
   - Implement pagination
   - Add search functionality
   - Add sorting

6. **Documentation**
   - Write comprehensive README.md
   - Include setup instructions
   - Document API endpoints
   - Add examples

