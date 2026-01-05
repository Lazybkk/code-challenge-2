# Scoreboard API Service - Technical Specification

## 📋 Overview

This document specifies the API service module for a real-time scoreboard system that displays the top 10 user scores with live updates. The system allows users to perform actions that increase their scores, with secure authorization to prevent malicious score manipulation.

## 🎯 Requirements

### Functional Requirements

1. **Scoreboard Display**
   - Display top 10 user scores in real-time
   - Update automatically when scores change
   - Show user identifier and current score

2. **Score Updates**
   - Accept score update requests from authenticated users
   - Validate score increments
   - Update leaderboard in real-time

3. **Security**
   - Authenticate users before allowing score updates
   - Prevent unauthorized score manipulation
   - Rate limit score update requests

4. **Real-time Updates**
   - Push scoreboard updates to all connected clients
   - Maintain WebSocket connections efficiently
   - Handle connection failures gracefully

### Non-Functional Requirements

- **Performance**: Top 10 query should complete in < 50ms
- **Scalability**: Support 10,000+ concurrent WebSocket connections
- **Availability**: 99.9% uptime
- **Security**: All score updates must be authenticated

## 🏗️ Architecture

### System Components

1. **API Server**: RESTful API for score updates
2. **WebSocket Server**: Real-time updates via WebSocket
3. **Leaderboard Service**: Efficient top 10 retrieval
4. **Authentication Service**: User authentication and authorization
5. **Database**: Persistent storage for user scores
6. **Cache Layer**: Redis for leaderboard and real-time updates

### Technology Stack

- **API Framework**: ExpressJS (Node.js) or FastAPI (Python)
- **WebSocket**: Socket.io (Node.js) or WebSockets (Python)
- **Database**: PostgreSQL or MongoDB for user data
- **Cache**: Redis (Sorted Sets for leaderboard)
- **Authentication**: JWT tokens
- **Message Queue**: Redis Pub/Sub for real-time updates

## 📡 API Endpoints

### 1. Update User Score

**Endpoint**: `POST /api/scores/update`

**Authentication**: Required (JWT Bearer Token)

**Request Body**:
```json
{
  "userId": "user123",
  "scoreIncrement": 10,
  "actionId": "action_abc123",
  "timestamp": "2024-01-01T12:00:00Z"
}
```

**Response** (200 OK):
```json
{
  "success": true,
  "userId": "user123",
  "newScore": 150,
  "rank": 5,
  "message": "Score updated successfully"
}
```

**Error Responses**:
- `401 Unauthorized`: Missing or invalid authentication token
- `400 Bad Request`: Invalid request data (e.g., negative score increment)
- `429 Too Many Requests`: Rate limit exceeded
- `403 Forbidden`: User not authorized to update score

### 2. Get Leaderboard

**Endpoint**: `GET /api/scores/leaderboard`

**Authentication**: Optional (for personalized rank)

**Query Parameters**:
- `limit` (optional): Number of top scores to return (default: 10, max: 100)

**Response** (200 OK):
```json
{
  "leaderboard": [
    {
      "userId": "user456",
      "score": 1000,
      "rank": 1
    },
    {
      "userId": "user789",
      "score": 950,
      "rank": 2
    }
    // ... up to top 10
  ],
  "updatedAt": "2024-01-01T12:00:00Z"
}
```

### 3. Get User Rank

**Endpoint**: `GET /api/scores/user/:userId/rank`

**Authentication**: Required

**Response** (200 OK):
```json
{
  "userId": "user123",
  "score": 150,
  "rank": 5,
  "totalUsers": 1000
}
```

## 🔌 WebSocket API

### Connection

**URL**: `ws://api.example.com/scores`

**Authentication**: JWT token in query parameter or initial handshake

**Connection Example**:
```javascript
const socket = io('ws://api.example.com/scores', {
  auth: {
    token: 'jwt_token_here'
  }
});
```

### Events

#### Client → Server

**`subscribe:leaderboard`**
- Subscribe to leaderboard updates
- No payload required

**`unsubscribe:leaderboard`**
- Unsubscribe from leaderboard updates
- No payload required

#### Server → Client

**`leaderboard:update`**
- Broadcasted when leaderboard changes
- Payload:
```json
{
  "leaderboard": [
    {
      "userId": "user456",
      "score": 1000,
      "rank": 1
    }
    // ... top 10
  ],
  "updatedAt": "2024-01-01T12:00:00Z"
}
```

**`score:updated`**
- Sent to specific user when their score is updated
- Payload:
```json
{
  "userId": "user123",
  "newScore": 150,
  "rank": 5,
  "previousRank": 6
}
```

## 🔐 Authentication & Authorization

### Authentication Flow

1. User authenticates via login endpoint (outside this module)
2. Server returns JWT token
3. Client includes token in:
   - `Authorization: Bearer <token>` header for REST API
   - WebSocket connection query parameter or handshake

### Authorization Rules

1. **Score Updates**:
   - User can only update their own score
   - Token must contain valid `userId` claim
   - Request `userId` must match token `userId`

2. **Rate Limiting**:
   - Maximum 10 score updates per minute per user
   - Maximum 100 score updates per hour per user
   - Implemented using Redis with sliding window

3. **Score Validation**:
   - Score increment must be positive
   - Maximum increment per request: 100 points
   - Minimum increment: 1 point

## 📊 Data Models

### User Score
```typescript
interface UserScore {
  userId: string;
  score: number;
  updatedAt: Date;
  lastActionId?: string;
}
```

### Leaderboard Entry
```typescript
interface LeaderboardEntry {
  userId: string;
  score: number;
  rank: number;
}
```

### Score Update Request
```typescript
interface ScoreUpdateRequest {
  userId: string;
  scoreIncrement: number;
  actionId: string;
  timestamp: string;
}
```

## 🔄 Execution Flow

### Score Update Flow

```
┌─────────┐
│ Client  │
└────┬────┘
     │
     │ 1. POST /api/scores/update
     │    Authorization: Bearer <token>
     │    { userId, scoreIncrement, actionId }
     │
     ▼
┌─────────────────┐
│  API Gateway    │
│  (Auth Check)   │
└────┬────────────┘
     │
     │ 2. Validate JWT token
     │    Extract userId from token
     │
     ▼
┌─────────────────┐
│  Auth Middleware│
└────┬────────────┘
     │
     │ 3. Verify userId matches token
     │    Check rate limits
     │
     ▼
┌─────────────────┐
│ Score Service   │
└────┬────────────┘
     │
     │ 4. Validate score increment
     │    (positive, within limits)
     │
     ▼
┌─────────────────┐
│  Redis Cache    │
│  (Sorted Set)   │
└────┬────────────┘
     │
     │ 5. Update user score
     │    ZINCRBY user_scores userId increment
     │
     ▼
┌─────────────────┐
│  Database       │
│  (PostgreSQL)   │
└────┬────────────┘
     │
     │ 6. Persist score update
     │    (async, eventual consistency)
     │
     ▼
┌─────────────────┐
│  Redis Pub/Sub  │
└────┬────────────┘
     │
     │ 7. Publish score update event
     │    PUBLISH leaderboard:update { userId, newScore }
     │
     ▼
┌─────────────────┐
│ WebSocket Server│
└────┬────────────┘
     │
     │ 8. Broadcast to all connected clients
     │    Emit 'leaderboard:update' event
     │
     ▼
┌─────────┐
│ Clients │
│ (All)   │
└─────────┘
```

### Leaderboard Query Flow

```
┌─────────┐
│ Client  │
└────┬────┘
     │
     │ 1. GET /api/scores/leaderboard
     │
     ▼
┌─────────────────┐
│  API Gateway    │
└────┬────────────┘
     │
     │ 2. Check Redis cache
     │
     ▼
┌─────────────────┐
│  Redis Cache    │
│  (Sorted Set)   │
└────┬────────────┘
     │
     │ 3. ZREVRANGE user_scores 0 9
     │    Get top 10 scores
     │
     ▼
┌─────────────────┐
│  Response       │
└────┬────────────┘
     │
     │ 4. Return leaderboard
     │
     ▼
┌─────────┐
│ Client  │
└─────────┘
```

### Real-time Update Flow

```
┌─────────┐
│ Client  │
└────┬────┘
     │
     │ 1. WebSocket connection
     │    ws://api/scores?token=<jwt>
     │
     ▼
┌─────────────────┐
│ WebSocket Server│
└────┬────────────┘
     │
     │ 2. Authenticate connection
     │    Validate JWT token
     │
     ▼
┌─────────────────┐
│  Redis Pub/Sub  │
└────┬────────────┘
     │
     │ 3. Subscribe to channel
     │    SUBSCRIBE leaderboard:update
     │
     ▼
┌─────────────────┐
│  Event Listener │
└────┬────────────┘
     │
     │ 4. On score update event:
     │    - Fetch new top 10 from Redis
     │    - Broadcast to all connected clients
     │
     ▼
┌─────────┐
│ Clients │
│ (All)   │
└─────────┘
```

## 🗄️ Database Schema

### PostgreSQL Schema

```sql
CREATE TABLE user_scores (
    user_id VARCHAR(255) PRIMARY KEY,
    score BIGINT NOT NULL DEFAULT 0,
    updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
    last_action_id VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_user_scores_score ON user_scores(score DESC);
CREATE INDEX idx_user_scores_updated_at ON user_scores(updated_at);
```

### Redis Data Structure

**Sorted Set**: `user_scores`
- Key: `user_scores`
- Score: User's total score (number)
- Member: User ID (string)

**Operations**:
- `ZINCRBY user_scores <increment> <userId>`: Update score
- `ZREVRANGE user_scores 0 9 WITHSCORES`: Get top 10
- `ZREVRANK user_scores <userId>`: Get user rank

## 🔒 Security Considerations

### 1. Authentication
- All score update requests must include valid JWT token
- Token expiration: 1 hour
- Token refresh mechanism recommended

### 2. Authorization
- Users can only update their own scores
- Server validates `userId` in token matches request `userId`
- Admin users may have special permissions (future enhancement)

### 3. Rate Limiting
- **Per User**: 10 requests/minute, 100 requests/hour
- **Per IP**: 50 requests/minute (fallback for unauthenticated)
- Implemented using Redis with sliding window algorithm

### 4. Input Validation
- Score increment: 1-100 points per request
- User ID: Alphanumeric, 3-50 characters
- Action ID: UUID format validation
- Timestamp: ISO 8601 format, within 5 minutes of server time

### 5. Score Manipulation Prevention
- Maximum score increment per request: 100 points
- Action ID tracking to prevent duplicate updates
- Timestamp validation to prevent replay attacks
- Rate limiting to prevent rapid-fire updates

## ⚡ Performance Optimization

### 1. Caching Strategy
- **Redis Sorted Set**: Primary source for leaderboard queries
- **TTL**: No expiration (persistent)
- **Update Strategy**: Write-through cache

### 2. Database Optimization
- Async writes to PostgreSQL (eventual consistency)
- Batch updates every 5 seconds or 100 updates
- Index on `score` column for efficient queries

### 3. WebSocket Optimization
- Connection pooling
- Message compression for large payloads
- Heartbeat mechanism (ping/pong every 30 seconds)

### 4. Query Optimization
- Top 10 query: O(log N + M) where M=10 (Redis Sorted Set)
- User rank query: O(log N) (Redis ZREVRANK)
- Cache leaderboard for 1 second to reduce Redis calls

## 🧪 Testing Requirements

### Unit Tests
- Score update validation
- Authentication middleware
- Rate limiting logic
- Leaderboard calculation

### Integration Tests
- API endpoint testing
- WebSocket connection testing
- Redis operations
- Database persistence

### Load Tests
- 1000 concurrent score updates
- 10,000 WebSocket connections
- Leaderboard query under load

## 📈 Monitoring & Observability

### Metrics to Track
- Score update requests per second
- WebSocket connection count
- Leaderboard query latency (p50, p95, p99)
- Rate limit violations
- Authentication failures
- Redis cache hit rate

### Logging
- All score updates (userId, increment, timestamp)
- Authentication events
- Rate limit violations
- WebSocket connection/disconnection events

### Alerts
- High rate of authentication failures
- Redis connection failures
- Database write failures
- WebSocket connection drops > 10%

## 🚀 Deployment Considerations

### Environment Variables
```bash
# Database
DATABASE_URL=postgresql://user:pass@host:5432/dbname
REDIS_URL=redis://host:6379

# Authentication
JWT_SECRET=your-secret-key
JWT_EXPIRATION=3600

# Rate Limiting
RATE_LIMIT_PER_MINUTE=10
RATE_LIMIT_PER_HOUR=100

# WebSocket
WS_PORT=3001
WS_PATH=/scores
```

### Scaling Strategy
- **Horizontal Scaling**: Multiple API server instances
- **Load Balancer**: Round-robin with sticky sessions for WebSocket
- **Redis Cluster**: For high availability
- **Database Replication**: Read replicas for leaderboard queries

## 💡 Areas for Improvement

### Short-term Improvements

1. **Action Verification**
   - Implement action ID tracking to prevent duplicate score updates
   - Store action history in database
   - Validate action completion before score update

2. **Enhanced Security**
   - Implement CAPTCHA for suspicious activity
   - Add IP-based rate limiting
   - Log all score updates for audit trail

3. **Performance**
   - Implement leaderboard caching (1-2 second TTL)
   - Batch database writes
   - Use connection pooling for database

### Medium-term Improvements

1. **Advanced Features**
   - Historical leaderboard (daily/weekly/monthly)
   - User score history and trends
   - Achievement system integration
   - Score multipliers for special actions

2. **Analytics**
   - Score distribution analysis
   - User engagement metrics
   - Leaderboard change frequency
   - Peak usage patterns

3. **Scalability**
   - Implement message queue (RabbitMQ/Kafka) for score updates
   - Database sharding by userId
   - CDN for static leaderboard data

### Long-term Improvements

1. **Advanced Leaderboard**
   - Multiple leaderboards (global, regional, friends)
   - Time-based leaderboards (daily, weekly, all-time)
   - Category-based leaderboards

2. **Gamification**
   - Badges and achievements
   - Streak tracking
   - Seasonal leaderboards
   - Rewards system

3. **Machine Learning**
   - Anomaly detection for score manipulation
   - Predictive ranking
   - Personalized leaderboards

## 📝 Implementation Checklist

### Phase 1: Core Functionality
- [ ] Set up project structure
- [ ] Implement authentication middleware
- [ ] Create score update API endpoint
- [ ] Implement Redis Sorted Set for leaderboard
- [ ] Create leaderboard query endpoint
- [ ] Set up database schema
- [ ] Implement rate limiting

### Phase 2: Real-time Updates
- [ ] Set up WebSocket server
- [ ] Implement Redis Pub/Sub
- [ ] Create WebSocket event handlers
- [ ] Implement leaderboard broadcast
- [ ] Add connection management

### Phase 3: Security & Validation
- [ ] Implement JWT authentication
- [ ] Add input validation
- [ ] Implement rate limiting
- [ ] Add action ID tracking
- [ ] Create audit logging

### Phase 4: Testing & Optimization
- [ ] Write unit tests
- [ ] Write integration tests
- [ ] Performance testing
- [ ] Load testing
- [ ] Optimize queries

### Phase 5: Deployment
- [ ] Set up monitoring
- [ ] Configure alerts
- [ ] Deploy to staging
- [ ] Load testing in staging
- [ ] Deploy to production

## 📚 Additional Resources

### API Documentation
- OpenAPI/Swagger specification (to be generated)
- Postman collection (to be created)

### Developer Guide
- Local development setup
- Testing guide
- Contribution guidelines

## 📞 Support

For questions or clarifications, contact:
- Technical Lead: [Name]
- Product Owner: [Name]
- Engineering Team: [Team Email]

---

**Document Version**: 1.0  
**Last Updated**: 2024-01-01  
**Status**: Ready for Implementation

