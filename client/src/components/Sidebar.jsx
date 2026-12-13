import { NavLink } from 'react-router-dom';
import { Briefcase, LayoutDashboard, ListChecks, PlusCircle, X } from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/applications', label: 'Applications', icon: ListChecks, end: true },
  { to: '/applications/new', label: 'Add Application', icon: PlusCircle, end: true },
];

function Sidebar({ isOpen, onClose }) {
  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Primary navigation">
        <div>
          <div className="sidebar-header">
            <div className="brand">
              <div className="brand-icon">
                <Briefcase size={18} />
              </div>
              <div>
                <p className="brand-name">TrackMate</p>
                <p className="brand-subtitle">Job Application Tracker</p>
              </div>
            </div>
            <button
              type="button"
              className="sidebar-close-btn"
              onClick={onClose}
              aria-label="Close navigation menu"
            >
              <X size={20} />
            </button>
          </div>

          <nav className="sidebar-nav">
            <div className="nav-section-label">Menu</div>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onClose}
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          <strong>Career Pipeline</strong>
          <span>Stay organized from application to offer.</span>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
