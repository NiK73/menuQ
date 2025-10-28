// Notification utilities for admin dashboard

export class NotificationManager {
  private static instance: NotificationManager;
  private audioContext: AudioContext | null = null;
  private isEnabled = true;

  private constructor() {
    // Initialize audio context on first user interaction
    if (typeof window !== 'undefined') {
      document.addEventListener('click', this.initAudioContext.bind(this), { once: true });
    }
  }

  static getInstance(): NotificationManager {
    if (!NotificationManager.instance) {
      NotificationManager.instance = new NotificationManager();
    }
    return NotificationManager.instance;
  }

  private initAudioContext() {
    try {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (error) {
      console.warn('Audio context not supported:', error);
    }
  }

  // Play notification sound
  playNotificationSound(type: 'new-order' | 'order-update' = 'new-order') {
    if (!this.isEnabled || !this.audioContext) return;

    try {
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      // Different sounds for different notification types
      if (type === 'new-order') {
        // Pleasant chime for new orders
        oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
        oscillator.frequency.setValueAtTime(1000, this.audioContext.currentTime + 0.1);
        oscillator.frequency.setValueAtTime(1200, this.audioContext.currentTime + 0.2);
      } else {
        // Subtle beep for updates
        oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime);
      }

      gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);

      oscillator.start(this.audioContext.currentTime);
      oscillator.stop(this.audioContext.currentTime + 0.3);
    } catch (error) {
      console.warn('Failed to play notification sound:', error);
    }
  }

  // Request browser notification permission
  async requestNotificationPermission(): Promise<boolean> {
    if (!('Notification' in window)) {
      console.warn('Browser notifications not supported');
      return false;
    }

    if (Notification.permission === 'granted') {
      return true;
    }

    if (Notification.permission === 'denied') {
      return false;
    }

    const permission = await Notification.requestPermission();
    return permission === 'granted';
  }

  // Show browser notification
  showBrowserNotification(title: string, options?: NotificationOptions) {
    if (!('Notification' in window) || Notification.permission !== 'granted') {
      return;
    }

    const notification = new Notification(title, {
      icon: '/icon-192x192.svg',
      badge: '/icon-192x192.svg',
      ...options,
    });

    // Auto-close after 5 seconds
    setTimeout(() => notification.close(), 5000);

    return notification;
  }

  // Enable/disable notifications
  setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
  }

  isNotificationEnabled(): boolean {
    return this.isEnabled;
  }
}

// Export singleton instance
export const notificationManager = NotificationManager.getInstance();

// Utility functions
export const playNewOrderSound = () => notificationManager.playNotificationSound('new-order');
export const playOrderUpdateSound = () => notificationManager.playNotificationSound('order-update');

export const showNewOrderNotification = (orderNumber: string, tableName: string) => {
  notificationManager.showBrowserNotification(
    `New Order #${orderNumber}`,
    {
      body: `Order received from ${tableName}`,
      tag: 'new-order',
      requireInteraction: true,
    }
  );
};