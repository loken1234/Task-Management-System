import { create } from 'zustand';
import { getNotificationsAPI, markReadAPI, markAllReadAPI, clearNotificationsAPI } from '../api/api';

const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,

  fetchNotifications: async () => {
    const res = await getNotificationsAPI();
    set({
      notifications: res.data,
      unreadCount: res.data.filter((n) => !n.isRead).length,
    });
  },

  addNotification: (notif) => {
    set((s) => ({
      notifications: [notif, ...s.notifications],
      unreadCount: s.unreadCount + 1,
    }));
  },

  markRead: async (id) => {
    await markReadAPI(id);
    set((s) => ({
      notifications: s.notifications.map((n) => n._id === id ? { ...n, isRead: true } : n),
      unreadCount: Math.max(0, s.unreadCount - 1),
    }));
  },

  markAllRead: async () => {
    await markAllReadAPI();
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, isRead: true })),
      unreadCount: 0,
    }));
  },

  clearAll: async () => {
    await clearNotificationsAPI();
    set({ notifications: [], unreadCount: 0 });
  },
}));

export default useNotificationStore;
