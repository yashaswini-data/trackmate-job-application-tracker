import { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import ApplicationList from './pages/ApplicationList';
import AddApplication from './pages/AddApplication';
import EditApplication from './pages/EditApplication';
import ApplicationDetails from './pages/ApplicationDetails';

function NotFoundPage() {
  return (
    <div className="card state-box">
      <h2 className="state-title">Page not found</h2>
      <p className="state-desc">The page you are looking for does not exist.</p>
      <Link to="/" className="btn btn-primary">
        Go to Dashboard
      </Link>
    </div>
  );
}

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notification, setNotification] = useState(null);

  const notify = useCallback((type, message) => {
    setNotification({ id: Date.now(), type, message });
  }, []);

  useEffect(() => {
    if (!notification) return undefined;
    const timer = setTimeout(() => {
      setNotification(null);
    }, 4500);
    return () => clearTimeout(timer);
  }, [notification]);

  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="main-wrapper">
          <Navbar onMenuToggle={() => setSidebarOpen((prev) => !prev)} />

          <main className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/applications" element={<ApplicationList notify={notify} />} />
              <Route path="/applications/new" element={<AddApplication notify={notify} />} />
              <Route path="/applications/:id" element={<ApplicationDetails notify={notify} />} />
              <Route path="/applications/:id/edit" element={<EditApplication notify={notify} />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
        </div>
      </div>

      {notification && (
        <div
          className={`notification-banner ${notification.type}`}
          role={notification.type === 'error' ? 'alert' : 'status'}
        >
          {notification.type === 'success' ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
          <span>{notification.message}</span>
          <button
            type="button"
            className="notification-close"
            onClick={() => setNotification(null)}
            aria-label="Dismiss notification"
          >
            <X size={16} />
          </button>
        </div>
      )}
    </BrowserRouter>
  );
}

export default App;
