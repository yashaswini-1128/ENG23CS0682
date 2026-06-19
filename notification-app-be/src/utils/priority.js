/**
 * Priority Scoring Logic for Campus Notifications
 *
 * Priority = combination of type weight + recency
 *   - Placement (weight 3) > Result (weight 2) > Event (weight 1)
 *   - Within the same type, more recent notifications rank higher
 *
 * Score formula: typeWeight × 10^12 + createdAt_timestamp_ms
 *
 * Using a min-heap of size N to efficiently maintain top-N
 * as new notifications stream in — O(M log N) time, O(N) space.
 */

export const TYPE_WEIGHTS = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

/**
 * Compute the priority score for a single notification.
 * Higher score = higher priority.
 */
export function computeScore(notification) {
  const typeWeight = TYPE_WEIGHTS[notification.Type] ?? 0;
  const timestamp = notification.CreatedAt
    ? new Date(notification.CreatedAt).getTime()
    : 0;
  // typeWeight * 1e12 ensures type always dominates recency
  return typeWeight * 1e12 + timestamp;
}

/**
 * MinHeap implementation for maintaining top-N priority notifications.
 * push() and pop() are O(log N).
 */
class MinHeap {
  constructor() {
    this.heap = [];
  }

  size() { return this.heap.length; }

  peek() { return this.heap[0]; }

  push(item) {
    this.heap.push(item);
    this._bubbleUp(this.heap.length - 1);
  }

  pop() {
    const top = this.heap[0];
    const last = this.heap.pop();
    if (this.heap.length > 0) {
      this.heap[0] = last;
      this._sinkDown(0);
    }
    return top;
  }

  _bubbleUp(i) {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.heap[parent]._score <= this.heap[i]._score) break;
      [this.heap[parent], this.heap[i]] = [this.heap[i], this.heap[parent]];
      i = parent;
    }
  }

  _sinkDown(i) {
    const n = this.heap.length;
    while (true) {
      let smallest = i;
      const left = 2 * i + 1, right = 2 * i + 2;
      if (left < n && this.heap[left]._score < this.heap[smallest]._score) smallest = left;
      if (right < n && this.heap[right]._score < this.heap[smallest]._score) smallest = right;
      if (smallest === i) break;
      [this.heap[smallest], this.heap[i]] = [this.heap[i], this.heap[smallest]];
      i = smallest;
    }
  }
}

/**
 * Get top N priority unread notifications using a min-heap.
 * Time: O(M log N), Space: O(N)
 *
 * @param {Array} notifications - Raw notification array from API
 * @param {number} n - Number of top notifications to return (default 10)
 * @returns {Array} Top N notifications sorted by priority (highest first)
 */
export function getTopPriorityNotifications(notifications, n = 10) {
  const heap = new MinHeap();

  for (const notif of notifications) {
    // Filter: only unread (if IsRead field exists; if absent treat all as unread)
    if (notif.IsRead === true) continue;

    const scored = { ...notif, _score: computeScore(notif) };

    if (heap.size() < n) {
      heap.push(scored);
    } else if (scored._score > heap.peek()._score) {
      heap.pop();          // evict lowest-priority from heap
      heap.push(scored);   // insert new higher-priority notification
    }
  }

  // Extract and sort descending (highest priority first)
  return heap.heap
    .sort((a, b) => b._score - a._score)
    .map(({ _score, ...notif }) => notif); // remove internal _score field
}
