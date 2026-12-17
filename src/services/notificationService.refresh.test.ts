import { afterEach, describe, expect, it, vi } from 'vitest';
import { NotificationService } from './notificationService';

const { handlers, hub } = vi.hoisted(() => {
  const handlers = new Map<string, (...args: any[]) => void>();
  const hub = {
    state: 'Disconnected',
    on: vi.fn((event: string, callback: (...args: any[]) => void) => handlers.set(event, callback)),
    onreconnecting: vi.fn(), onreconnected: vi.fn(), onclose: vi.fn(),
    start: vi.fn(async () => { hub.state = 'Connected'; }),
    stop: vi.fn(async () => { hub.state = 'Disconnected'; })
  };
  return { handlers, hub };
});
vi.mock('@microsoft/signalr', () => ({
  HubConnectionState: { Disconnected: 'Disconnected' }, LogLevel: { Warning: 'Warning' },
  HubConnectionBuilder: class {
    withUrl() { return this; }
    withAutomaticReconnect() { return this; }
    configureLogging() { return this; }
    build() { return hub; }
  }
}));

afterEach(async () => { await NotificationService.disconnect(); sessionStorage.clear(); vi.useRealTimers(); });

describe('pending approval notification refresh signals', () => {
  it('refreshes all local subscribers after a successful decision event', () => {
    const listener = vi.fn();
    const unsubscribe = NotificationService.subscribe(listener);
    try {
      window.dispatchEvent(new Event('onlinefs:notifications-changed'));
      expect(listener).toHaveBeenCalledTimes(1);
    } finally { unsubscribe(); }
  });

  it('refreshes another signed-in session when the server invalidates its approval queue', async () => {
    vi.useFakeTimers();
    sessionStorage.setItem('token', 'synthetic-token');
    const listener = vi.fn();
    const unsubscribe = NotificationService.subscribe(listener);
    await NotificationService.initialize();
    try {
      expect(handlers.has('ApprovalQueueChanged')).toBe(true);
      handlers.get('ApprovalQueueChanged')!({ leaveRequestId: 12 });
      await vi.advanceTimersByTimeAsync(101);
      expect(listener).toHaveBeenCalledTimes(1);
    } finally { unsubscribe(); }
  });
});
