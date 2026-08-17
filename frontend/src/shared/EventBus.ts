export type EventCallback<T = any> = (payload: T) => void;

interface Subscription {
  id: string;
  eventName: string;
  callback: EventCallback;
}

class EventBusService {
  private subscriptions: Subscription[] = [];

  /**
   * Subscribe to a platform event.
   * @param eventName The name of the event (e.g. 'auth.role_changed')
   * @param callback Function to execute when event is published
   * @returns A function to unsubscribe
   */
  subscribe<T = any>(eventName: string, callback: EventCallback<T>): () => void {
    const id = Math.random().toString(36).substring(2, 9);
    this.subscriptions.push({ id, eventName, callback });
    
    return () => {
      this.subscriptions = this.subscriptions.filter(sub => sub.id !== id);
    };
  }

  /**
   * Publish an event to all subscribers.
   * @param eventName The name of the event
   * @param payload The data to pass to subscribers
   */
  publish<T = any>(eventName: string, payload?: T): void {
    const subs = this.subscriptions.filter(sub => sub.eventName === eventName);
    subs.forEach(sub => {
      try {
        sub.callback(payload);
      } catch (error) {
        console.error(`[EventBus] Error executing callback for event ${eventName}:`, error);
      }
    });
  }
}

export const EventBus = new EventBusService();

// Common Platform Events
export const PLATFORM_EVENTS = {
  ROLE_CHANGED: 'identity.role_changed',
  THEME_CHANGED: 'theme.changed',
  MODULE_REGISTERED: 'module.registered',
  NOTIFICATION_CREATED: 'notification.created'
};
