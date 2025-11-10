// src/components/Notifications/NotificationBadge.jsx
import React from "react";
import { Bell } from "lucide-react";
import { useNotifications } from "../../context/NotificationContext";
import "./Notifications.css";

const NotificationBadge = ({ onClick }) => {
  const { unreadCount } = useNotifications();

  return (
    <button className="notification-badge-button" onClick={onClick}>
      <Bell size={20} />
      {unreadCount > 0 && (
        <span className="notification-badge-count">{unreadCount > 99 ? "99+" : unreadCount}</span>
      )}
    </button>
  );
};

export default NotificationBadge;
