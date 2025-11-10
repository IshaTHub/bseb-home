import React, { useEffect, useState } from 'react';
import { Button } from 'react-bootstrap';

const NotificationPanel = ({ role }) => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    fetch(`http://localhost:5000/notifications?role=${role}`)
      .then(res => res.json())
      .then(setNotifications);
  }, [role]);

  const markAsRead = (id) => {
    fetch(`http://localhost:5000/notifications/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ read: true })
    }).then(() => {
      setNotifications(n => n.map(notif => notif.id === id ? { ...notif, read: true } : notif));
    });
  };

  const clearAll = () => {
    notifications.forEach(n => markAsRead(n.id));
  };

  return (
    <div>
      <h6>Notifications</h6>
      {notifications.length === 0 ? (
        <p className="text-muted">No notifications</p>
      ) : (
        <ul className="list-group">
          {notifications.map(n => (
            <li
              key={n.id}
              className={`list-group-item d-flex justify-content-between ${n.read ? 'text-muted' : ''}`}
            >
              {n.text}
              {!n.read && (
                <Button size="sm" variant="outline-primary" onClick={() => markAsRead(n.id)}>
                  Mark as Read
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      {notifications.some(n => !n.read) && (
        <Button className="mt-2" variant="danger" size="sm" onClick={clearAll}>
          Mark All as Read
        </Button>
      )}
    </div>
  );
};

export default NotificationPanel;
