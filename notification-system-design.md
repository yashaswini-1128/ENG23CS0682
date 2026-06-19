# Notification System Design

## Stage 1: Priority Inbox

### Problem Statement

The campus notification platform receives a high volume of notifications across three categories — **Placement**, **Result**, and **Event**. Users lose track of important updates. The goal is to build a **Priority Inbox** that always displays the **top 10 most important unread notifications** based on type importance and recency.

---

## Priority Algorithm

### Scoring Formula

Priority is a **combination of type weight and recency**:

```
score = typeWeight × 10¹² + createdAtTimestamp(ms)
```

### Type Weights

| Type      | Weight | Rationale                                      |
|-----------|--------|------------------------------------------------|
| Placement | 3      | Career-critical; highest urgency               |
| Result    | 2      | Academic performance; time-sensitive           |
| Event     | 1      | Informational; least urgent                   |

### Recency

- `createdAtTimestamp` is the Unix millisecond timestamp of the notification.
- Multiplying `typeWeight` by `10¹²` ensures **type priority always dominates** — no Event notification can outrank a Placement notification, regardless of age.
- Within the same type, the **most recently created** notification ranks higher.

### Example

| Notification          | Type      | Weight | Timestamp (ms) | Score              |
|-----------------------|-----------|--------|----------------|--------------------|
| Infosys Drive         | Placement | 3      | 1718770000000  | 3×10¹² + 1.718×10¹² |
| Mid-sem Results       | Result    | 2      | 1718780000000  | 2×10¹² + 1.718×10¹² |
| Cultural Fest         | Event     | 1      | 1718790000000  | 1×10¹² + 1.718×10¹² |

→ Infosys Drive ranks first despite being older.

---

## Maintaining Top 10 Efficiently with New Notifications

### Current Approach (React + REST polling)

- The frontend **polls** `GET /evaluation-service/notifications` every **30 seconds**.
- On each poll, all notifications are fetched, scored, and **sorted descending by score**.
- Top 10 are sliced and rendered.

**Time Complexity per refresh:** O(M log M) where M = total notification count.

### Scalable Alternative (for large M): Min-Heap of size N

If M grows very large (e.g., millions), maintain a **min-heap of size 10**:

```
Algorithm:
  heap = MinHeap of size 10 (keyed by score)
  for each incoming notification:
    score = computeScore(notification)
    if heap.size < 10:
      heap.push(notification)
    else if score > heap.peek().score:
      heap.pop()        // remove lowest priority
      heap.push(notification)  // insert new higher-priority one
  return heap.toArray().sort(desc)
```

**Time Complexity:** O(M log N) where N = 10 → effectively O(M)  
**Space Complexity:** O(N) = O(10) = O(1)

This approach is ideal for a **streaming/real-time** notification system.

---

## Logging

All API calls, hook state changes, and component renders are logged through the **Logging Middleware** (`logging-middleware/logger.js`) in structured JSON format:

```json
{
  "timestamp": "2026-06-19T05:45:00.000Z",
  "level": "INFO",
  "context": "fetchNotifications",
  "message": "Notifications fetched successfully",
  "count": 42
}
```

Log levels: `DEBUG`, `INFO`, `WARN`, `ERROR`.

---

## Architecture

```
[API: GET /evaluation-service/notifications]
            ↓ (Bearer token auth)
    [fetchNotifications() — api/notifications.js]
            ↓
    [useNotifications() hook]
            ↓ scores & filters top 10
    [NotificationsPage — displays Priority Inbox]
            ↓
    [NotificationCard × 10 — ranked by priority]
```

---

## Filter Support

Users can filter by type (`All / Placement / Result / Event`) via toggle buttons. Filtering applies **before** the top-10 priority ranking, allowing users to see the top 10 within a specific category.

---

## Technologies Used

- **React 19 + Vite** — Frontend framework
- **MUI v9** — UI component library
- **Custom Logging Middleware** — Structured JSON logging
- **Fetch API** — HTTP requests with Bearer auth

---

*Stage 1 implementation by Yashaswini*
