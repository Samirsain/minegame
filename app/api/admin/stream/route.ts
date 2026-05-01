import { adminEvents } from '@/lib/admin-events'

/**
 * GET /api/admin/stream
 * Server-Sent Events endpoint for real-time admin dashboard updates.
 * Admin panel connects to this once and receives push events instantly.
 */
export async function GET() {
  let unsubscribe: (() => void) | null = null

  const stream = new ReadableStream({
    start(controller) {
      const encoder = new TextEncoder()

      // Send a heartbeat comment every 20s to keep connection alive
      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(': heartbeat\n\n'))
        } catch {
          cleanup()
        }
      }, 20_000)

      // Send initial connection confirmation
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({ type: 'connected', ts: Date.now() })}\n\n`)
      )

      // Subscribe to admin events
      unsubscribe = adminEvents.subscribe((event) => {
        try {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(event)}\n\n`)
          )
        } catch {
          cleanup()
        }
      })

      function cleanup() {
        clearInterval(heartbeat)
        if (unsubscribe) { unsubscribe(); unsubscribe = null }
        try { controller.close() } catch {}
      }
    },
    cancel() {
      if (unsubscribe) { unsubscribe(); unsubscribe = null }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no', // Disable Nginx buffering
    },
  })
}
