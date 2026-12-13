import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, FolderOpen, Plus } from 'lucide-react';
import StatisticsCards from '../components/StatisticsCards';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  extractApplicationsList,
  getApplications,
  getErrorMessage,
  isRequestCanceled,
} from '../services/api';
import { APPLICATION_STATUSES, STATUS_COLORS, formatDate } from '../services/constants';

function Dashboard() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const loadDashboard = async () => {
      try {
        const result = await getApplications({ sort: 'newest' }, { signal: controller.signal });
        const list = extractApplicationsList(result);
        setApplications(list);
        setError('');
        setLoading(false);
      } catch (err) {
        if (isRequestCanceled(err)) return;
        setError(getErrorMessage(err, 'Failed to load dashboard data.'));
        setLoading(false);
      }
    };

    loadDashboard();
    return () => {
      controller.abort();
    };
  }, [reloadCount]);

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setReloadCount((prev) => prev + 1);
  };

  const stats = useMemo(() => {
    const counts = {
      total: applications.length,
      applied: 0,
      assessment: 0,
      interview: 0,
      offer: 0,
      rejected: 0,
    };

    for (const app of applications) {
      const key = app.status?.toLowerCase();
      if (key && Object.prototype.hasOwnProperty.call(counts, key)) {
        counts[key] += 1;
      }
    }
    return counts;
  }, [applications]);

  const recentApplications = useMemo(() => applications.slice(0, 5), [applications]);

  if (loading) {
    return <LoadingSpinner message="Loading dashboard statistics..." />;
  }

  if (error) {
    return (
      <div className="card state-box">
        <div className="state-icon" style={{ backgroundColor: '#fef2f2', color: '#dc2626' }}>
          <AlertCircle size={22} />
        </div>
        <h2 className="state-title">Unable to load dashboard</h2>
        <p className="state-desc">{error}</p>
        <button type="button" className="btn btn-primary" onClick={handleRetry}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div>
      <StatisticsCards stats={stats} />

      {applications.length === 0 ? (
        <div className="card state-box">
          <div className="state-icon">
            <FolderOpen size={22} />
          </div>
          <h2 className="state-title">No applications tracked yet</h2>
          <p className="state-desc">
            Start organizing your job search by adding your first internship or full-time application.
          </p>
          <Link to="/applications/new" className="btn btn-primary">
            <Plus size={16} />
            <span>Add First Application</span>
          </Link>
        </div>
      ) : (
        <div className="dashboard-grid">
          <section className="card">
            <div className="card-header">
              <h2 className="card-title">Application Status Overview</h2>
            </div>
            <div className="card-body">
              <div className="status-overview-list">
                {APPLICATION_STATUSES.map((status) => {
                  const count = stats[status.toLowerCase()] || 0;
                  const percentage = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
                  const barColor = STATUS_COLORS[status]?.bar || '#4f46e5';

                  return (
                    <div key={status}>
                      <div className="status-row-header">
                        <StatusBadge status={status} />
                        <span className="status-row-count">
                          {count} ({percentage}%)
                        </span>
                      </div>
                      <div className="progress-track">
                        <div
                          className="progress-fill"
                          style={{ width: `${percentage}%`, backgroundColor: barColor }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <h2 className="card-title">Recent Applications</h2>
              <Link
                to="/applications"
                className="btn btn-secondary"
                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
              >
                <span>View All</span>
                <ArrowRight size={14} />
              </Link>
            </div>
            <div className="card-body">
              <div className="recent-list">
                {recentApplications.map((app) => (
                  <div className="recent-item" key={app._id}>
                    <div>
                      <Link to={`/applications/${app._id}`} className="recent-item-title">
                        {app.companyName}
                      </Link>
                      <p className="recent-item-meta">
                        {app.jobRole} • {app.jobType}
                      </p>
                    </div>
                    <div className="recent-item-right">
                      <StatusBadge status={app.status} />
                      <span className="recent-item-meta">{formatDate(app.applicationDate)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
