import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Dropdown, Button, Offcanvas, Spinner, Badge, Tooltip, OverlayTrigger } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBell } from '@fortawesome/free-solid-svg-icons';
import NotificationPanel from '../NotificationPanel';

// Utility for first name from full name
const firstName = (name) =>
  name ? (name.split(' ')[0] || name) : 'User';

const Topbar = ({ onToggleSidebar }) => {
  const { userRole = 'guest', logout, switchRole } = useAuth();

  const [profile, setProfile] = useState({
    name: '',
    avatar: '/favicon.ico',
    notifications: [],
  });

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [showNotif, setShowNotif] = useState(false);

  useEffect(() => {
    if (!userRole) return;
    setLoadingProfile(true);
    fetch(`http://localhost:5000/userProfiles?role=${userRole}`)
      .then((res) => res.json())
      .then((data) => {
        setProfile(data[0] || {
          name: 'Guest',
          avatar: '/favicon.ico',
          notifications: [],
        });
      })
      .catch(() =>
        setProfile({
          name: 'Guest',
          avatar: '/favicon.ico',
          notifications: [],
        })
      )
      .finally(() => setLoadingProfile(false));
  }, [userRole]);

  // Show a red badge on notification bell if there are unread notifications
  const unreadCount = profile?.notifications?.filter(n => n.read === false).length || 0;

  return (
    <>
      <header className="topbar px-3 py-2 bg-white shadow-sm border-bottom d-flex justify-content-between align-items-center" style={{ zIndex: 1042 }}>
        {/* Branding */}
        <div className="d-flex flex-column">
          <h5 className="mb-0 text-primary fw-semibold">BSEB IFMS Portal</h5>
          <small className="text-muted text-capitalize">{userRole} Dashboard</small>
        </div>

        {/* Right Section */}
        <div className="d-flex align-items-center gap-3">

          {/* Sidebar Toggle (Mobile Only) */}
          <Button
            variant="light"
            size="sm"
            className="d-md-none"
            onClick={onToggleSidebar}
            aria-label="Toggle Sidebar"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor"
                 className="bi bi-list" viewBox="0 0 16 16">
              <path fillRule="evenodd"
                d="M2.5 12.5a.5.5 0 0 1 0-1h11a.5.5 0 0 1 0 1h-11zm0-4a.5.5 0 0 1 0-1h11a.5.5 0 0 1 0 1h-11zm0-4a.5.5 0 0 1 0-1h11a.5.5 0 0 1 0 1h-11z" />
            </svg>
          </Button>

          {/* Role Switcher */}
          {switchRole && (
            <FormWithTooltip />
          )}

          {/* Notifications */}
          <div className="position-relative">
            <OverlayTrigger
              placement="bottom"
              overlay={<Tooltip id="notif-tooltip">View Notifications</Tooltip>}
            >
              <Button
                variant="light"
                size="sm"
                className="position-relative"
                onClick={() => setShowNotif(true)}
                aria-label="Show Notifications"
              >
                <FontAwesomeIcon icon={faBell} />
                {unreadCount > 0 && (
                  <Badge pill bg="danger"
                    className="position-absolute top-0 end-0 translate-middle"
                    style={{ fontSize: 9, minWidth: 12 }}>
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </Badge>
                )}
              </Button>
            </OverlayTrigger>
          </div>

          {/* User Profile Dropdown */}
          <Dropdown align="end">
            <Dropdown.Toggle
              variant="light"
              id="dropdown-user"
              className="d-flex align-items-center gap-2"
              aria-label="User Menu"
              style={{ minWidth: 70 }}
            >
              <img
                src={profile.avatar}
                alt="User Avatar"
                className="rounded-circle border"
                width="36"
                height="36"
                style={{ objectFit: "cover" }}
              />
              <span className="fw-semibold d-none d-md-inline text-dark">
                {loadingProfile ? (
                  <Spinner animation="border" size="sm" />
                ) : (
                  firstName(profile.name) || 'Guest'
                )}
              </span>
            </Dropdown.Toggle>
            <Dropdown.Menu>
              <Dropdown.Item disabled className="text-uppercase text-muted">
                {userRole}
              </Dropdown.Item>
              <Dropdown.Divider />
              <Dropdown.Item href="/profile">My Profile</Dropdown.Item>
              <Dropdown.Item href="/settings">Settings</Dropdown.Item>
              <Dropdown.Divider />
              <Dropdown.Item onClick={logout}>Logout</Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </div>
      </header>

      {/* Notification Panel */}
      <Offcanvas
        show={showNotif}
        onHide={() => setShowNotif(false)}
        placement="end"
        scroll
        backdrop={false}
        style={{ zIndex: 2000 }}
      >
        <Offcanvas.Header closeButton>
          <Offcanvas.Title>Notifications</Offcanvas.Title>
        </Offcanvas.Header>
        <Offcanvas.Body>
          <NotificationPanel role={userRole} />
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );

  // Inline role switcher for brevity (move out if reused in layout)
  function FormWithTooltip() {
    return (
      <OverlayTrigger
        placement="bottom"
        overlay={<Tooltip id="role-switch-tt">Switch user/admin role</Tooltip>}
      >
        <select
          value={userRole}
          onChange={e => switchRole(e.target.value)}
          className="form-select form-select-sm w-auto"
          aria-label="Switch Role"
        >
          <option value="admin">Admin</option>
          <option value="vendor">Vendor</option>
          <option value="employee">Employee</option>
          <option value="auditor">Auditor</option>
          <option value="aggregator">Aggregator</option>
          <option value="finance">Finance Officer</option>
        </select>
      </OverlayTrigger>
    );
  }
};

export default Topbar;
