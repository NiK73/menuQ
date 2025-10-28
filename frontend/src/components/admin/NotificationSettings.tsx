'use client';

import { useState, useEffect } from 'react';
import { Bell, BellOff, Volume2, VolumeX } from 'lucide-react';
import { notificationManager } from '@/utils/notifications';

interface NotificationSettingsProps {
  className?: string;
}

export default function NotificationSettings({ className = '' }: NotificationSettingsProps) {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [browserNotificationsEnabled, setBrowserNotificationsEnabled] = useState(false);
  const [browserNotificationsSupported, setBrowserNotificationsSupported] = useState(false);

  useEffect(() => {
    // Check if browser notifications are supported
    setBrowserNotificationsSupported('Notification' in window);
    
    // Check current permission status
    if ('Notification' in window) {
      setBrowserNotificationsEnabled(Notification.permission === 'granted');
    }
  }, []);

  const handleSoundToggle = () => {
    const newState = !soundEnabled;
    setSoundEnabled(newState);
    notificationManager.setEnabled(newState);
    
    // Save to localStorage
    localStorage.setItem('notificationSoundEnabled', newState.toString());
  };

  const handleBrowserNotificationToggle = async () => {
    if (!browserNotificationsSupported) return;

    if (browserNotificationsEnabled) {
      // Can't programmatically disable, just update state
      setBrowserNotificationsEnabled(false);
    } else {
      // Request permission
      const granted = await notificationManager.requestNotificationPermission();
      setBrowserNotificationsEnabled(granted);
    }
  };

  const testNotification = () => {
    if (soundEnabled) {
      notificationManager.playNotificationSound('new-order');
    }
    
    if (browserNotificationsEnabled) {
      notificationManager.showBrowserNotification(
        'Test Notification',
        { body: 'This is a test notification from your QR Menu system.' }
      );
    }
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Sound Toggle */}
      <button
        onClick={handleSoundToggle}
        className={`p-2 rounded-lg transition-colors ${
          soundEnabled 
            ? 'bg-green-100 text-green-600 hover:bg-green-200' 
            : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
        }`}
        title={soundEnabled ? 'Sound notifications enabled' : 'Sound notifications disabled'}
      >
        {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
      </button>

      {/* Browser Notifications Toggle */}
      {browserNotificationsSupported && (
        <button
          onClick={handleBrowserNotificationToggle}
          className={`p-2 rounded-lg transition-colors ${
            browserNotificationsEnabled 
              ? 'bg-blue-100 text-blue-600 hover:bg-blue-200' 
              : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
          }`}
          title={browserNotificationsEnabled ? 'Browser notifications enabled' : 'Browser notifications disabled'}
        >
          {browserNotificationsEnabled ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
        </button>
      )}

      {/* Test Button */}
      <button
        onClick={testNotification}
        className="px-3 py-1 text-xs bg-orange-100 text-orange-600 rounded-lg hover:bg-orange-200 transition-colors"
      >
        Test
      </button>
    </div>
  );
}