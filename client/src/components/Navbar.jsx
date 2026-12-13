import { Link, useLocation } from 'react-router-dom';
import { Menu, Plus } from 'lucide-react';

const PAGE_HEADERS = {
  '/': {
    title: 'Dashboard',
    subtitle: 'Overview of your job and internship pipeline',
  },
  '/applications': {
    title: 'Applications',
    subtitle: 'Search, filter, and manage all submitted applications',
  },
  '/applications/new': {
    title: 'Add Application',
    subtitle: 'Record a new job or internship application',
  },
};

function getHeaderInfo(pathname) {
  if (PAGE_HEADERS[pathname]) {
    return PAGE_HEADERS[pathname];
  }
  if (pathname.endsWith('/edit')) {
    return {
      title: 'Edit Application',
      subtitle: 'Update application status, role details, or notes',
    };
  }
  if (pathname.startsWith('/applications/')) {
    return {
      title: 'Application Details',
      subtitle: 'Full record of your job application',
    };
  }
  return {
    title: 'TrackMate',
    subtitle: 'Job Application Tracker',
  };
}

function Navbar({ onMenuToggle }) {
  const { pathname } = useLocation();
  const { title, subtitle } = getHeaderInfo(pathname);
  const showAddButton = pathname !== '/applications/new';

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="menu-toggle-btn"
          onClick={onMenuToggle}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <div>
          <h1 className="page-title">{title}</h1>
          <p className="page-subtitle">{subtitle}</p>
        </div>
      </div>

      {showAddButton && (
        <Link to="/applications/new" className="btn btn-primary">
          <Plus size={16} />
          <span>Add Application</span>
        </Link>
      )}
    </header>
  );
}

export default Navbar;
