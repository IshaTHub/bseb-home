import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBars, faTimes, faChevronDown, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { Tooltip } from 'react-tooltip';
import 'react-tooltip/dist/react-tooltip.css';
import '../../assets/styles/sidebar.css';
import { getRoleConfig } from '../../config/roles';

const Sidebar = ({ show, setShow }) => {
  const { user } = useAuth();
  const role = user?.role?.toLowerCase() || 'employee';

  // Get role-specific configuration
  const roleConfig = getRoleConfig(role);
  const menu = roleConfig.navigation || [];

  const [collapsed, setCollapsed] = useState(false);
  const [openSection, setOpenSection] = useState(null);

  const toggleSidebar = () => setCollapsed(prev => !prev);
  const handleParentClick = idx => setOpenSection(prev => (prev === idx ? null : idx));

  return (
    <div className={`sidebar-wrapper ${collapsed ? 'collapsed' : ''} ${show ? 'show' : ''}`}>
      <div className="sidebar-toggle" onClick={toggleSidebar}>
        <FontAwesomeIcon icon={collapsed ? faBars : faTimes} />
      </div>
      <aside className="sidebar">
        <div className="sidebar-header d-flex align-items-center">
          {!collapsed && (
            <h6 className="text-label d-flex align-items-center mb-0 mt-2 ms-2">
              <span className="role-badge me-2">{roleConfig.displayName}</span>
              Panel
            </h6>
          )}
        </div>

        <ul className="nav flex-column mt-2">
          {menu.map((item, idx) =>
            item.children ? (
              <React.Fragment key={item.label}>
                <li
                  className={`nav-item parent-label ${openSection === idx ? 'open' : ''}`}
                  style={{
                    cursor: "pointer",
                    userSelect: "none",
                    fontWeight: 600,
                    background: openSection === idx ? "#f8f9fa" : "transparent"
                  }}
                  onClick={() => handleParentClick(idx)}
                >
                  <span className="nav-link parent-link d-flex align-items-center">
                    <FontAwesomeIcon icon={item.icon} className="fa-icon me-2" />
                    {!collapsed && <span className="sidebar-label">{item.label}</span>}
                    <span className="ms-auto">
                      <FontAwesomeIcon
                        icon={openSection === idx ? faChevronDown : faChevronRight}
                        size="sm"
                      />
                    </span>
                  </span>
                </li>
                {/* Submenu – show only if parent open */}
                {openSection === idx && (
                  <ul className="nav flex-column sidebar-submenu" style={{ background: "#fafdff" }}>
                    {item.children.map(child => (
                      <li
                        key={child.path}
                        className="nav-item child-item ms-3"
                        style={{ fontWeight: 400 }}
                      >
                        <NavLink
                          to={child.path}
                          data-tooltip-id="sidebar-tooltip"
                          data-tooltip-content={collapsed ? child.label : ''}
                          className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                          end
                        >
                          <FontAwesomeIcon icon={child.icon} className="fa-icon me-2" />
                          {!collapsed && <span className="sidebar-label">{child.label}</span>}
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                )}
              </React.Fragment>
            ) : (
              <li key={item.path} className="nav-item mt-2">
                <NavLink
                  to={item.path}
                  data-tooltip-id="sidebar-tooltip"
                  data-tooltip-content={collapsed ? item.label : ''}
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  end
                >
                  <FontAwesomeIcon icon={item.icon} className="fa-icon me-2" />
                  {!collapsed && <span className="sidebar-label">{item.label}</span>}
                </NavLink>
              </li>
            )
          )}
        </ul>
      </aside>
      <Tooltip id="sidebar-tooltip" place="right" />
    </div>
  );
};

export default Sidebar;