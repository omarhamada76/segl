type EventCallback = (payload: any) => void

class EventBus {
  private listeners: Record<string, EventCallback[]> = {}

  /** Subscribe to an event. Returns an unsubscribe function. */
  on(event: string, callback: EventCallback): () => void {
    if (!this.listeners[event]) {
      this.listeners[event] = []
    }
    this.listeners[event].push(callback)
    return () => this.off(event, callback)
  }

  /** Unsubscribe from an event. */
  off(event: string, callback: EventCallback): void {
    if (!this.listeners[event]) return
    this.listeners[event] = this.listeners[event].filter((cb) => cb !== callback)
  }

  /** Trigger all subscribers of an event. */
  emit(event: string, payload?: any): void {
    if (!this.listeners[event]) return
    this.listeners[event].forEach((cb) => {
      try {
        cb(payload)
      } catch (err) {
        console.error(`Error in event listener for event "${event}":`, err)
      }
    })
  }
}

export const eventBus = new EventBus()
