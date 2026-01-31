# Pastebin-Lite  (Node.js + Redis)

## 📌 Project Description

Pastebin-Lite is a backend service built with **Node.js and Redis** that allows users to create text pastes and share them via a unique URL.

Each paste can optionally have:
- **Time-to-Live (TTL)** — expires after a specified number of seconds
- **Maximum view limit** — expires after a certain number of views

Once a paste expires (by time or views), it becomes unavailable and returns **HTTP 404**.

This backend is designed to work reliably on **serverless platforms** and supports **deterministic time testing** for automated graders.

---

## 🛠️ Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Persistence Layer:** Redis
- **Architecture:** Controllers + Routers
- **Deployment-ready:** Compatible with Vercel / serverless environments

---

## 📂 Project Structure

```
backend/
├── controllers/
│   ├── pasteController.js
│   └── healthController.js
│
├── routes/
│   ├── pasteRoutes.js
│   └── healthRoutes.js
│
├── utils/
│   ├── redis.js
│   └── time.js
│
├── app.js
├── server.js
├── package.json
├── .env.example
└── README.md
```

---

🚀 Deployed Backend URL: https://pastebin-lite-production-a38f.up.railway.app/


## ▶️ How to Run the Backend Locally

### 1️⃣ Prerequisites

- **Node.js v18+**
- **Redis** (cloud)

---

### 2️⃣ Clone the Repository

```bash
git clone https://github.com/sridaransivakumar-s/Pastebin-Lite.git
cd Pastebin-lite
```

---

### 3️⃣ Configure Environment Variables

Create a `.env` file in the project root:

```env
UPSTASH_REDIS_REST_URL = "YOUR REDIS URL"
UPSTASH_REDIS_REST_TOKEN = "YOUR REDIS TOKEN"
```

### 4️⃣ Start Redis Locally

```bash
redis-server
```

Verify Redis is running:

```bash
redis-cli ping
# PONG
```

---

### 5️⃣ Install Dependencies

```bash
npm install
```

---

### 6️⃣ Start the Server

```bash
node server.js
```

The backend will run at:

```
http://localhost:3000
```

---

## 🔗 API Endpoints

### Health Check
```
GET /api/healthz
```

Response:
```json
{ "ok": true }
```

---

### Create a Paste
```
POST /api/pastes
```

Request Body:
```json
{
  "content": "Hello World",
  "ttl_seconds": 60,
  "max_views": 5
}
```

Rules:
- `content` is required and must be non-empty
- `ttl_seconds` ≥ 1 (optional)
- `max_views` ≥ 1 (optional)

Response:
```json
{
  "id": "abc123",
  "url": "http://localhost:3000/p/abc123"
}
```

---

### Fetch a Paste (API)
```
GET /api/pastes/:id
```

Response:
```json
{
  "content": "Hello World",
  "remaining_views": 4,
  "expires_at": "2026-01-01T00:00:00.000Z"
}
```

Each successful fetch **counts as one view**.

---

### View a Paste (HTML)
```
GET /p/:id
```

- Returns HTML containing the paste content
- Returns **404** if expired or missing
- Paste content is safely rendered (no script execution)

---

## ⏱️ Deterministic Time Testing

When `TEST_MODE=1` is enabled, the backend uses the request header below as the current time **only for expiry logic**:

```
x-test-now-ms: <milliseconds since epoch>
```

If the header is missing, system time is used.

---

## 🧠 Persistence Layer

### Redis

Redis is used to persist pastes across requests.

**Why Redis?**
- Supports native TTL
- Fast key-value access
- Works well with serverless platforms
- Avoids in-memory state issues

Each paste is stored as a Redis hash containing:
- `content`
- `expires_at`
- `remaining_views`

Atomic Redis operations ensure:
- No negative view counts
- No serving expired pastes under concurrent load

---

## ✅ Assignment Compliance

- ✔ Persistent storage (Redis)
- ✔ TTL and view-count constraints
- ✔ Deterministic expiry testing
- ✔ JSON-only API responses
- ✔ Proper HTTP status codes
- ✔ No global mutable state
- ✔ No secrets committed
- ✔ Clean controller-router separation
