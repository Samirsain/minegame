/**
 * lib/admin-events.ts
 * Global in-memory event emitter for real-time admin push via SSE.
 * Works on single-instance deployments (local dev, Railway, Render, VPS).
 */

type EventType = 'deposit' | 'withdrawal' | 'user'

interface AdminEvent {
  type: EventType
  data: Record<string, any>
  ts: number
}

type Listener = (event: AdminEvent) => void

// Store active SSE clients
const clients = new Set<Listener>()

export const adminEvents = {
  /** Subscribe to admin events. Returns unsubscribe fn. */
  subscribe(fn: Listener) {
    clients.add(fn)
    return () => clients.delete(fn)
  },

  /** Emit an event to all connected admin clients */
  emit(type: EventType, data: Record<string, any>) {
    const event: AdminEvent = { type, data, ts: Date.now() }
    clients.forEach(fn => {
      try { fn(event) } catch {}
    })
  },

  get clientCount() {
    return clients.size
  },
}
