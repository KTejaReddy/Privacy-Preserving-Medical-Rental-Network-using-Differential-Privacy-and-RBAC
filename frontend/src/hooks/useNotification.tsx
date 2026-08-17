import { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import type { Notification } from '../types';

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Partial<Notification>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotifications: () => void;
}

const defaultNotifications: Notification[] = [
  { id: '1', userId: '1', type: 'system', title: 'System Updated', message: 'MediShare Secure v2.0 has been deployed', isRead: false, createdAt: new Date(Date.now() - 3600000).toISOString() },
  { id: '2', userId: '1', type: 'security', title: 'Security Alert', message: 'New login detected from unknown device', isRead: false, createdAt: new Date(Date.now() - 7200000).toISOString() },
  { id: '3', userId: '1', type: 'maintenance', title: 'Maintenance Due', message: 'Ventilator V-2000 scheduled for preventive maintenance', isRead: false, createdAt: new Date(Date.now() - 86400000).toISOString() },
  { id: '4', userId: '1', type: 'inventory', title: 'Low Stock Alert', message: 'Infusion Pump IP-500 inventory below threshold', isRead: true, createdAt: new Date(Date.now() - 172800000).toISOString() },
  { id: '5', userId: '1', type: 'privacy', title: 'Privacy Budget Updated', message: 'Monthly privacy budget has been refreshed', isRead: true, createdAt: new Date(Date.now() - 259200000).toISOString() },
  { id: '6', userId: '1', type: 'rental', title: 'Rental Overdue', message: 'ECG Monitor EM-3000 rental is overdue', isRead: false, createdAt: new Date(Date.now() - 43200000).toISOString() },
];

const NotificationContext = createContext<NotificationContextType | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] = useState<Notification[]>(defaultNotifications);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const addNotification = useCallback((notification: Partial<Notification>) => {
    const newNotif: Notification = {
      id: Math.random().toString(36).substring(7),
      userId: '1',
      type: 'system',
      title: '',
      message: '',
      isRead: false,
      createdAt: new Date().toISOString(),
      ...notification,
    };
    setNotifications(prev => [newNotif, ...prev]);
  }, []);

  const markAsRead = useCallback((id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, addNotification, markAsRead, markAllAsRead, clearNotifications }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotification must be used within NotificationProvider');
  return ctx;
}
