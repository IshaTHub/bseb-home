// src/components/Notifications/NotificationPanel.jsx
import React from "react";
import { X, CheckCheck, RefreshCw } from "lucide-react";
import { useNotifications } from "../../context/NotificationContext";
import NotificationItem from "./NotificationItem";
import "./Notifications.css";

const NotificationPanel = ({ isOpen, onClose }) => {
  const {
    notifications,
    loading,
    filter,
    setFilter,
    markAsRead,
    markAsUnread,
    deleteNotification,
    markAllAsRead,
    fetchNotifications,
  } = useNotifications();

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div className="notification-overlay" onClick={onClose}></div>

      {/* Panel */}
      <div className={`notification-panel ${isOpen ? "open" : ""}`}>
        {/* Header */}
        <div className="notification-panel-header">
          <h5>Notifications</h5>
          <button className="notification-close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="notification-filter-tabs">
          <button
            className={`filter-tab ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
          >
            All
          </button>
          <button
            className={`filter-tab ${filter === "unread" ? "active" : ""}`}
            onClick={() => setFilter("unread")}
          >
            Unread
          </button>
        </div>

        {/* Actions */}
        <div className="notification-actions-bar">
          <button
            className="action-bar-btn"
            onClick={markAllAsRead}
            disabled={notifications.length === 0}
          >
            <CheckCheck size={16} />
            Mark all read
          </button>
          <button
            className="action-bar-btn"
            onClick={() => fetchNotifications(true)}
            disabled={loading}
          >
            <RefreshCw size={16} className={loading ? "spinning" : ""} />
            Refresh
          </button>
        </div>

        {/* Notification List */}
        <div className="notification-list">
          {loading && notifications.length === 0 ? (
            <div className="notification-empty">
              <RefreshCw size={32} className="spinning" />
              <p>Loading notifications...</p>
            </div>
          ) : notifications.length === 0 ? (
            <div className="notification-empty">
              <p>No notifications</p>
              <small>You're all caught up!</small>
            </div>
          ) : (
            notifications.map((notification) => (
              <NotificationItem
                key={notification.id}
                notification={notification}
                onMarkRead={markAsRead}
                onMarkUnread={markAsUnread}
                onDelete={deleteNotification}
              />
            ))
          )}
        </div>
      </div>
    </>
  );
};

export default NotificationPanel;
