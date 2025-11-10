//src/context/NotificationContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";
import notificationService from "../services/notificationService";
import { toast } from "react-toastify";

const NotificationContext = createContext();

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error("useNotifications must be used within NotificationProvider");
  }
  return context;
};

export const NotificationProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("all"); // "all" or "unread"

  // Fetch notifications
  const fetchNotifications = useCallback(
    async (showLoader = false) => {
      if (!user?.userId || !isAuthenticated) return;

      try {
        if (showLoader) setLoading(true);

        const onlyUnread = filter === "unread";
        const data = await notificationService.getByUser(user.userId, onlyUnread);

        setNotifications(data || []);

        // Calculate unread count
        const unread = (data || []).filter((n) => !n.is_read).length;
        setUnreadCount(unread);
      } catch (error) {
        console.error("Failed to fetch notifications:", error);
      } finally {
        if (showLoader) setLoading(false);
      }
    },
    [user?.userId, isAuthenticated, filter]
  );

  // Mark as read
  const markAsRead = async (id) => {
    try {
      await notificationService.markNotification(id, true);

      // Update local state
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
      setUnreadCount((prev) => Math.max(0, prev - 1));

      toast.success("Marked as read", { autoClose: 2000 });
    } catch (error) {
      toast.error("Failed to mark as read");
    }
  };

  // Mark as unread
  const markAsUnread = async (id) => {
    try {
      await notificationService.markNotification(id, false);

      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: false } : n)));
      setUnreadCount((prev) => prev + 1);

      toast.success("Marked as unread", { autoClose: 2000 });
    } catch (error) {
      toast.error("Failed to mark as unread");
    }
  };

  // Delete notification
  const deleteNotification = async (id) => {
    try {
      await notificationService.deleteNotification(id);

      const deletedNotif = notifications.find((n) => n.id === id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));

      if (deletedNotif && !deletedNotif.is_read) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }

      toast.success("Notification deleted", { autoClose: 2000 });
    } catch (error) {
      toast.error("Failed to delete notification");
    }
  };

  // Mark all as read
  const markAllAsRead = async () => {
    try {
      const unreadIds = notifications.filter((n) => !n.is_read).map((n) => n.id);

      await Promise.all(unreadIds.map((id) => notificationService.markNotification(id, true)));

      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnreadCount(0);

      toast.success("All marked as read", { autoClose: 2000 });
    } catch (error) {
      toast.error("Failed to mark all as read");
    }
  };

  // Polling setup (every 30 seconds)
  useEffect(() => {
    if (!isAuthenticated || !user?.userId) return;

    // Initial fetch
    fetchNotifications(true);

    // Setup polling
    const interval = setInterval(() => {
      fetchNotifications(false); // Silent fetch
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [fetchNotifications, isAuthenticated, user?.userId]);

  // Refetch when filter changes
  useEffect(() => {
    if (isAuthenticated && user?.userId) {
      fetchNotifications(true);
    }
  }, [filter, fetchNotifications, isAuthenticated, user?.userId]);

  const value = {
    notifications,
    unreadCount,
    loading,
    filter,
    setFilter,
    fetchNotifications,
    markAsRead,
    markAsUnread,
    deleteNotification,
    markAllAsRead,
  };

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
};
