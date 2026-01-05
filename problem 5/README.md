# ExpressJS CRUD API with TypeScript

A RESTful API built with ExpressJS and TypeScript that provides CRUD operations for managing posts. The application uses SQLite database with Prisma ORM for data persistence.

## 🚀 Features

- **Full CRUD Operations**: Create, Read, Update, Delete posts
- **Filtering & Pagination**: List posts with search, sorting, and pagination
- **Type Safety**: Built with TypeScript for type safety
- **Input Validation**: Zod schema validation for request data
- **Error Handling**: Comprehensive error handling middleware
- **Database**: SQLite with Prisma ORM

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn

## 🛠️ Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Setup environment variables:**
   ```bash
   cp .env.example .env
   ```
   
   The `.env` file will contain:
   ```env
   PORT=3000
   NODE_ENV=development
   DATABASE_URL="file:./dev.db"
   ```

3. **Generate Prisma Client:**
   ```bash
   npm run db:generate
   ```

4. **Run database migrations:**
   ```bash
   npm run db:migrate
   ```

## 🏃 Running the Application

### Development Mode
```bash
npm run dev
```

The server will start on `http://localhost:3000` (or the port specified in `.env`).

### Production Mode
```bash
npm run build
npm start
```

## 📚 API Endpoints

Base URL: `http://localhost:3000/api/posts`

### 1. Create a Post
```http
POST /api/posts
Content-Type: application/json

{
  "title": "My First Post",
  "content": "This is the content of my post",
  "author": "John Doe"
}
```

**Response (201 Created):**
```json
{
  "id": 1,
  "title": "My First Post",
  "content": "This is the content of my post",
  "author": "John Doe",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### 2. List Posts (with filters)
```http
GET /api/posts?page=1&limit=10&search=keyword&sort=createdAt&order=desc
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 100)
- `search` (optional): Search in title, content, or author
- `sort` (optional): Sort field - `title`, `author`, `createdAt`, `updatedAt` (default: `createdAt`)
- `order` (optional): Sort order - `asc` or `desc` (default: `desc`)

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 1,
      "title": "My First Post",
      "content": "This is the content",
      "author": "John Doe",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "updatedAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5
  }
}
```

### 3. Get Post by ID
```http
GET /api/posts/:id
```

**Response (200 OK):**
```json
{
  "id": 1,
  "title": "My First Post",
  "content": "This is the content",
  "author": "John Doe",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

**Error (404 Not Found):**
```json
{
  "error": "Post not found"
}
```

### 4. Update a Post
```http
PUT /api/posts/:id
Content-Type: application/json

{
  "title": "Updated Title",
  "content": "Updated content"
}
```

**Response (200 OK):**
```json
{
  "id": 1,
  "title": "Updated Title",
  "content": "Updated content",
  "author": "John Doe",
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T01:00:00.000Z"
}
```

### 5. Delete a Post
```http
DELETE /api/posts/:id
```

**Response (204 No Content)**

**Error (404 Not Found):**
```json
{
  "error": "Post not found"
}
```

## 🧪 Example Usage

### Using cURL

**Create a post:**
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Post",
    "content": "This is a test post",
    "author": "Jane Doe"
  }'
```

**List posts:**
```bash
curl http://localhost:3000/api/posts?page=1&limit=10
```

**Get post by ID:**
```bash
curl http://localhost:3000/api/posts/1
```

**Update post:**
```bash
curl -X PUT http://localhost:3000/api/posts/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Title"
  }'
```

**Delete post:**
```bash
curl -X DELETE http://localhost:3000/api/posts/1
```

## 📁 Project Structure

```
problem5/
├── src/
│   ├── app.ts                 # Express app configuration
│   ├── server.ts             # Server entry point
│   ├── config/
│   │   └── database.ts       # Prisma client setup
│   ├── controllers/
│   │   └── postController.ts # Request handlers
│   ├── services/
│   │   └── postService.ts    # Business logic
│   ├── routes/
│   │   └── postRoutes.ts     # Route definitions
│   ├── middleware/
│   │   └── errorHandler.ts   # Error handling
│   └── types/
│       └── index.ts          # TypeScript types & validation schemas
├── prisma/
│   └── schema.prisma         # Database schema
├── package.json
├── tsconfig.json
└── README.md
```

## 🗄️ Database

The application uses SQLite database with Prisma ORM. The database file (`dev.db`) will be created automatically when you run migrations.

### Prisma Commands

- **Generate Prisma Client:** `npm run db:generate`
- **Run Migrations:** `npm run db:migrate`
- **Open Prisma Studio:** `npm run db:studio` (GUI for database)

## 🔧 Configuration

### Environment Variables

- `PORT`: Server port (default: 3000)
- `NODE_ENV`: Environment mode (development/production)
- `DATABASE_URL`: SQLite database file path

## 🐛 Error Handling

The API returns appropriate HTTP status codes:

- `200 OK`: Successful GET, PUT requests
- `201 Created`: Successful POST requests
- `204 No Content`: Successful DELETE requests
- `400 Bad Request`: Validation errors
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server errors

## 📝 Validation Rules

- **Title**: Required, 1-200 characters
- **Content**: Required, minimum 1 character
- **Author**: Required, 1-100 characters
- **Page**: Must be a positive integer
- **Limit**: Must be a positive integer (max: 100)
- **Sort**: Must be one of: `title`, `author`, `createdAt`, `updatedAt`
- **Order**: Must be `asc` or `desc`

## 🧪 Testing

The project includes comprehensive unit tests using Jest and Supertest.

### Setup Tests (First Time)
```bash
# 1. Generate Prisma Client
npm run db:generate

# 2. (Optional) Create test database
DATABASE_URL="file:./test.db" npx prisma migrate deploy
```

### Run Tests
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Structure
- `tests/postService.test.ts` - Service layer tests
- `tests/postController.test.ts` - API endpoint tests
- `tests/validation.test.ts` - Validation schema tests
- `tests/setup.ts` - Test database setup and cleanup

### Troubleshooting

**Error: "Cannot find module '@prisma/client'"**
```bash
npm run db:generate
```

**Error: "Table 'Post' does not exist"**
```bash
DATABASE_URL="file:./test.db" npx prisma migrate deploy
```

## 🚀 Deployment

1. Build the project:
   ```bash
   npm run build
   ```

2. Set production environment variables

3. Run migrations:
   ```bash
   npm run db:migrate
   ```

4. Start the server:
   ```bash
   npm start
   ```

## 📄 License

ISC

