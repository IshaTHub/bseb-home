// src/components/Notifications/NotificationItem.jsx
import React from "react";
import { Check, X, Mail, MailOpen } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import "./Notifications.css";

const NotificationItem = ({ notification, onMarkRead, onMarkUnread, onDelete }) => {
  const { id, type, message, is_read, timestamp } = notification;

  const getTimeAgo = (date) => {
    try {
      return formatDistanceToNow(new Date(date), { addSuffix: true });
    } catch {
      return "Recently";
    }
  };

  const getTypeColor = (type) => {
    const typeMap = {
      "Grant Request": "#3b82f6",
      "Advance Paid": "#10b981",
      Payment: "#8b5cf6",
      Alert: "#f59e0b",
      Update: "#06b6d4",
    };
    return typeMap[type] || "#6b7280";
  };

  return (
    <div className={`notification-item ${!is_read ? "unread" : ""}`}>
      <div className="notification-item-header">
        <div className="notification-type-badge" style={{ backgroundColor: getTypeColor(type) }}>
          {type}
        </div>
        <span className="notification-time">{getTimeAgo(timestamp)}</span>
      </div>

      <p className="notification-message">{message || "No message"}</p>

      <div className="notification-actions">
        {!is_read ? (
          <button
            className="notification-action-btn read-btn"
            onClick={() => onMarkRead(id)}
            title="Mark as read"
          >
            <Check size={14} />
          </button>
        ) : (
          <button
            className="notification-action-btn unread-btn"
            onClick={() => onMarkUnread(id)}
            title="Mark as unread"
          >
            <Mail size={14} />
          </button>
        )}

        <button
          className="notification-action-btn delete-btn"
          onClick={() => onDelete(id)}
          title="Delete"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
};

export default NotificationItem;
