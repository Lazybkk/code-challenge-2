# System Architecture Diagrams

## 1. System Overview

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│   Client    │         │   Client    │         │   Client    │
│  (Browser)  │         │  (Mobile)   │         │  (Desktop)  │
└──────┬──────┘         └──────┬──────┘         └──────┬──────┘
       │                       │                       │
       │ HTTP/REST              │ HTTP/REST              │ HTTP/REST
       │ WebSocket              │ WebSocket              │ WebSocket
       │                       │                       │
       └───────────────────────┼───────────────────────┘
                               │
                    ┌──────────▼──────────┐
                    │   Load Balancer    │
                    └──────────┬──────────┘
                               │
                ┌──────────────┼──────────────┐
                │              │              │
       ┌────────▼─────┐ ┌──────▼──────┐ ┌────▼──────┐
       │  API Server  │ │ API Server  │ │API Server │
       │  Instance 1  │ │ Instance 2  │ │Instance 3 │
       └──────┬───────┘ └──────┬──────┘ └────┬──────┘
              │                │              │
              └────────────────┼──────────────┘
                               │
                ┌──────────────┼──────────────┐
                │              │              │
       ┌────────▼─────┐ ┌──────▼──────┐ ┌────▼──────┐
       │    Redis     │ │  PostgreSQL │ │  WebSocket│
       │  (Cache +    │ │  (Database) │ │  Server   │
       │   Pub/Sub)   │ │             │ │           │
       └──────────────┘ └─────────────┘ └───────────┘
```

## 2. Score Update Flow (Detailed)

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT                                │
│  1. User completes action                                    │
│  2. POST /api/scores/update                                 │
│     Headers: Authorization: Bearer <token>                  │
│     Body: { userId, scoreIncrement, actionId, timestamp }   │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                    API GATEWAY                               │
│  - Request routing                                           │
│  - SSL termination                                           │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│              AUTHENTICATION MIDDLEWARE                       │
│  1. Extract JWT token from header                            │
│  2. Verify token signature                                  │
│  3. Decode and extract userId                               │
│  4. Check token expiration                                  │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼ (if valid)
┌─────────────────────────────────────────────────────────────┐
│              AUTHORIZATION MIDDLEWARE                         │
│  1. Verify userId in token matches request userId            │
│  2. Check rate limits (Redis)                               │
│     - Per minute: 10 requests                               │
│     - Per hour: 100 requests                                │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼ (if authorized)
┌─────────────────────────────────────────────────────────────┐
│              VALIDATION MIDDLEWARE                           │
│  1. Validate scoreIncrement (1-100)                        │
│  2. Validate actionId format                               │
│  3. Validate timestamp (within 5 min)                      │
│  4. Check for duplicate actionId                           │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼ (if valid)
┌─────────────────────────────────────────────────────────────┐
│              SCORE SERVICE                                    │
│  1. Update Redis Sorted Set                                 │
│     ZINCRBY user_scores <increment> <userId>                │
│  2. Get new rank                                            │
│     ZREVRANK user_scores <userId>                           │
│  3. Get new score                                           │
│     ZSCORE user_scores <userId>                             │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│              DATABASE SERVICE (Async)                        │
│  1. Queue update for PostgreSQL                             │
│  2. Batch write every 5 seconds or 100 updates             │
│  3. Update user_scores table                                │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│              REDIS PUB/SUB                                   │
│  1. Publish event: leaderboard:update                       │
│     Channel: leaderboard:update                             │
│     Message: { userId, newScore, rank }                     │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│              WEBSOCKET SERVER                                │
│  1. Subscribe to Redis Pub/Sub channel                     │
│  2. On event: Fetch new top 10 from Redis                  │
│  3. Broadcast to all connected clients                      │
│     Event: 'leaderboard:update'                            │
│     Payload: { leaderboard: [...top 10] }                  │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                    CLIENTS (All)                             │
│  Receive 'leaderboard:update' event                         │
│  Update UI with new leaderboard                             │
└─────────────────────────────────────────────────────────────┘
```

## 3. Real-time Update Flow

```
┌─────────────┐
│   Client    │
└──────┬──────┘
       │
       │ 1. WebSocket Connection
       │    ws://api/scores?token=<jwt>
       │
       ▼
┌─────────────────────────────────────────┐
│         WEBSOCKET SERVER                 │
│  1. Authenticate connection (JWT)        │
│  2. Store connection in memory           │
│  3. Send initial leaderboard             │
└──────┬──────────────────────────────────┘
       │
       │ 2. Subscribe to Redis Pub/Sub
       │
       ▼
┌─────────────────────────────────────────┐
│         REDIS PUB/SUB                   │
│  Channel: leaderboard:update            │
│  Subscribers: All WebSocket servers     │
└──────┬──────────────────────────────────┘
       │
       │ 3. On score update event
       │
       ▼
┌─────────────────────────────────────────┐
│    EVENT HANDLER                        │
│  1. Fetch top 10 from Redis             │
│     ZREVRANGE user_scores 0 9           │
│  2. Format leaderboard data             │
│  3. Broadcast to all connections        │
└──────┬──────────────────────────────────┘
       │
       │ 4. Emit 'leaderboard:update'
       │
       ▼
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Client 1  │     │   Client 2  │     │   Client N  │
│  (Browser)  │     │  (Mobile)   │     │  (Desktop)  │
└─────────────┘     └─────────────┘     └─────────────┘
```

## 4. Data Flow Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                      WRITE PATH                              │
│                                                              │
│  Client → API → Auth → Validation → Score Service           │
│                                                              │
│                    ┌──────────────┐                         │
│                    │ Redis Cache  │ ← Primary (Fast)        │
│                    │ (Sorted Set) │                         │
│                    └──────┬───────┘                         │
│                           │                                  │
│                    ┌──────▼───────┐                         │
│                    │  PostgreSQL  │ ← Secondary (Persist)  │
│                    │  (Async)     │                         │
│                    └──────────────┘                         │
│                                                              │
└──────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│                      READ PATH                              │
│                                                              │
│  Client → API → Redis Cache → Response                      │
│                                                              │
│  (Top 10 query: O(log N + 10) - Very Fast)                  │
│                                                              │
└──────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────┐
│                  REAL-TIME UPDATE PATH                       │
│                                                              │
│  Score Update → Redis Pub/Sub → WebSocket Server            │
│                                                              │
│  → Broadcast to All Connected Clients                       │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

## 5. Security Flow

```
┌──────────────────────────────────────────────────────────────┐
│                    REQUEST ARRIVES                           │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼
┌──────────────────────────────────────────────────────────────┐
│              1. AUTHENTICATION CHECK                         │
│  - Extract JWT token                                         │
│  - Verify signature                                         │
│  - Check expiration                                         │
│  - Extract userId from claims                               │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼ (if valid)
┌──────────────────────────────────────────────────────────────┐
│              2. AUTHORIZATION CHECK                          │
│  - Verify userId matches token userId                        │
│  - Check user permissions                                   │
│  - Verify action ownership                                  │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼ (if authorized)
┌──────────────────────────────────────────────────────────────┐
│              3. RATE LIMITING CHECK                          │
│  - Check per-minute limit (Redis)                           │
│  - Check per-hour limit (Redis)                             │
│  - Increment counters                                       │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼ (if within limits)
┌──────────────────────────────────────────────────────────────┐
│              4. INPUT VALIDATION                             │
│  - Score increment: 1-100                                   │
│  - Action ID format                                         │
│  - Timestamp validation                                     │
│  - Duplicate action check                                   │
└───────────────────────┬─────────────────────────────────────┘
                        │
                        ▼ (if valid)
┌──────────────────────────────────────────────────────────────┐
│              5. PROCESS REQUEST                              │
│  - Update score                                             │
│  - Log for audit                                            │
└──────────────────────────────────────────────────────────────┘
```

## 6. Component Interaction

```
┌──────────────┐
│   Client    │
└──────┬───────┘
       │
       ├─── HTTP ────► ┌──────────────┐
       │              │  REST API    │
       │              │  Endpoints   │
       │              └──────┬───────┘
       │                     │
       │              ┌──────▼───────┐
       │              │  Auth Service │
       │              └──────┬───────┘
       │                     │
       │              ┌──────▼───────┐
       │              │Score Service │
       │              └──────┬───────┘
       │                     │
       │              ┌──────▼───────┐
       │              │ Redis Cache  │
       │              └──────┬───────┘
       │                     │
       │              ┌──────▼───────┐
       │              │  Database    │
       │              └──────────────┘
       │
       └─── WebSocket ──► ┌──────────────┐
                          │ WebSocket    │
                          │ Server       │
                          └──────┬───────┘
                                 │
                          ┌──────▼───────┐
                          │ Redis Pub/Sub│
                          └──────┬───────┘
                                 │
                          ┌──────▼───────┐
                          │ Broadcast    │
                          │ to Clients   │
                          └──────────────┘
```

## 7. Error Handling Flow

```
┌──────────────────────────────────────────────────────────────┐
│                    ERROR SCENARIOS                           │
└──────────────────────────────────────────────────────────────┘

1. Authentication Failure
   Client → 401 Unauthorized → Retry with valid token

2. Authorization Failure
   Client → 403 Forbidden → Cannot update other user's score

3. Rate Limit Exceeded
   Client → 429 Too Many Requests → Wait and retry

4. Validation Error
   Client → 400 Bad Request → Fix request data

5. Server Error
   Client → 500 Internal Server Error → Retry with exponential backoff

6. WebSocket Disconnection
   Client → Auto-reconnect → Resubscribe to leaderboard
```

## 8. Scalability Architecture

```
                    ┌──────────────┐
                    │ Load Balancer│
                    └──────┬───────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
   ┌────▼────┐       ┌────▼────┐       ┌────▼────┐
   │ Server  │       │ Server  │       │ Server  │
   │   1     │       │   2     │       │   3     │
   └────┬────┘       └────┬────┘       └────┬────┘
        │                 │                 │
        └─────────────────┼─────────────────┘
                          │
              ┌───────────┼───────────┐
              │           │           │
         ┌────▼────┐ ┌────▼────┐ ┌────▼────┐
         │ Redis   │ │PostgreSQL│ │ Message │
         │ Cluster │ │ Replica  │ │  Queue  │
         └─────────┘ └──────────┘ └─────────┘
```

