// src/services/notificationService.js
import ApiClient from "./ApiClient";

const notificationService = {
  // Create notification
  createNotification: async (data) => {
    try {
      const response = await ApiClient.post("/notifications/create", data);
      return response.data;
    } catch (error) {
      console.error("Error creating notification:", error);
      throw error;
    }
  },

  // Get all notifications (admin)
  getAllNotifications: async () => {
    try {
      const response = await ApiClient.get("/notifications/all");
      return response.data;
    } catch (error) {
      console.error("Error fetching all notifications:", error);
      throw error;
    }
  },

  // Get notifications by user ID
  getByUser: async (userId, onlyUnread = false) => {
    try {
      const response = await ApiClient.get(
        `/notifications/byuser/${userId}?onlyUnread=${onlyUnread}`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching user notifications:", error);
      throw error;
    }
  },

  // Mark notification as read/unread
  markNotification: async (id, isRead = true) => {
    try {
      const response = await ApiClient.post(`/notifications/status/${id}?isRead=${isRead}`);
      return response.data;
    } catch (error) {
      console.error("Error marking notification:", error);
      throw error;
    }
  },

  // Get single notification by ID
  getById: async (id) => {
    try {
      const response = await ApiClient.get(`/notifications/${id}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching notification:", error);
      throw error;
    }
  },

  // Delete notification
  deleteNotification: async (id) => {
    try {
      const response = await ApiClient.post(`/notifications/${id}`);
      return response.data;
    } catch (error) {
      console.error("Error deleting notification:", error);
      throw error;
    }
  },

  // Get unread count
  getUnreadCount: async (userId) => {
    try {
      const response = await ApiClient.get(`/notifications/byuser/${userId}?onlyUnread=true`);
      return response.data?.length || 0;
    } catch (error) {
      console.error("Error fetching unread count:", error);
      return 0;
    }
  },
};

export default notificationService;
