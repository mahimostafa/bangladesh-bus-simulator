type Listener<T> = (payload: T) => void;

/**
 * Lightweight typed event emitter allowing Babylon.js systems to broadcast
 * lifecycle progress and state snapshots without importing React.
 */
export class EventBus<Events extends { [K in keyof Events]: unknown }> {
  private listeners: { [K in keyof Events]?: Set<Listener<Events[K]>> } = {};

  public on<K extends keyof Events>(event: K, listener: Listener<Events[K]>): () => void {
    let set = this.listeners[event];
    if (!set) {
      set = new Set<Listener<Events[K]>>();
      this.listeners[event] = set;
    }
    set.add(listener);

    return () => {
      this.off(event, listener);
    };
  }

  public off<K extends keyof Events>(event: K, listener: Listener<Events[K]>): void {
    this.listeners[event]?.delete(listener);
  }

  public emit<K extends keyof Events>(event: K, payload: Events[K]): void {
    const set = this.listeners[event];
    if (!set || set.size === 0) {
      return;
    }
    for (const listener of set) {
      listener(payload);
    }
  }

  public clear(): void {
    this.listeners = {};
  }
}
