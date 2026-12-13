import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Eye, FolderOpen, Pencil, Plus, Trash2 } from 'lucide-react';
import SearchAndFilter from '../components/SearchAndFilter';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';
import {
  deleteApplication,
  extractApplicationsList,
  getApplications,
  getErrorMessage,
  isRequestCanceled,
} from '../services/api';
import { formatDate } from '../services/constants';

function ApplicationList({ notify }) {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('newest');
  const [reloadCount, setReloadCount] = useState(0);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const isDeletingRef = useRef(false);

  // Debounce search input only when searchTerm actually differs from debouncedSearch
  useEffect(() => {
    if (searchTerm === debouncedSearch) return undefined;
    const timer = setTimeout(() => {
      setLoading(true);
      setDebouncedSearch(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm, debouncedSearch]);

  useEffect(() => {
    const controller = new AbortController();

    const loadApplications = async () => {
      try {
        const result = await getApplications(
          {
            search: debouncedSearch,
            status: statusFilter,
            sort: sortOrder,
          },
          { signal: controller.signal }
        );
        const list = extractApplicationsList(result);
        setApplications(list);
        setError('');
        setLoading(false);
      } catch (err) {
        if (isRequestCanceled(err)) return;
        setError(getErrorMessage(err, 'Failed to load applications.'));
        setLoading(false);
      }
    };

    loadApplications();
    return () => {
      controller.abort();
    };
  }, [debouncedSearch, statusFilter, sortOrder, reloadCount]);

  const handleStatusChange = (value) => {
    setLoading(true);
    setStatusFilter(value);
  };

  const handleSortChange = (value) => {
    setLoading(true);
    setSortOrder(value);
  };

  const handleResetFilters = () => {
    const willRefetch =
      debouncedSearch !== '' || statusFilter !== 'All' || sortOrder !== 'newest';
    if (willRefetch) {
      setLoading(true);
    }
    setSearchTerm('');
    setDebouncedSearch('');
    setStatusFilter('All');
    setSortOrder('newest');
  };

  const handleRetry = () => {
    setLoading(true);
    setError('');
    setReloadCount((prev) => prev + 1);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || isDeletingRef.current) return;
    isDeletingRef.current = true;
    setIsDeleting(true);
    try {
      await deleteApplication(deleteTarget._id);
      setApplications((prev) => prev.filter((item) => item._id !== deleteTarget._id));
      notify('success', `Deleted application for ${deleteTarget.companyName}.`);
      setDeleteTarget(null);
    } catch (err) {
      notify('error', getErrorMessage(err, 'Could not delete application.'));
    } finally {
      isDeletingRef.current = false;
      setIsDeleting(false);
    }
  };

  const hasActiveFilters =
    debouncedSearch.trim() !== '' || statusFilter !== 'All';

  return (
    <div>
      <SearchAndFilter
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        statusFilter={statusFilter}
        onStatusChange={handleStatusChange}
        sortOrder={sortOrder}
        onSortChange={handleSortChange}
        onReset={handleResetFilters}
      />

      {loading ? (
        <LoadingSpinner message="Fetching applications..." />
      ) : error ? (
        <div className="card state-box">
          <div className="state-icon" style={{ backgroundColor: '#fef2f2', color: '#dc2626' }}>
            <AlertCircle size={22} />
          </div>
          <h2 className="state-title">Could not load applications</h2>
          <p className="state-desc">{error}</p>
          <button type="button" className="btn btn-primary" onClick={handleRetry}>
            Retry
          </button>
        </div>
      ) : applications.length === 0 ? (
        <div className="card state-box">
          <div className="state-icon">
            <FolderOpen size={22} />
          </div>
          <h2 className="state-title">
            {hasActiveFilters ? 'No matching applications found' : 'No applications yet'}
          </h2>
          <p className="state-desc">
            {hasActiveFilters
              ? 'Try clearing your search term or selecting a different status filter.'
              : 'Keep track of every role you apply to by creating your first application record.'}
          </p>
          {hasActiveFilters ? (
            <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
              Clear Filters
            </button>
          ) : (
            <Link to="/applications/new" className="btn btn-primary">
              <Plus size={16} />
              <span>Add Application</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="card">
          <div className="card-header">
            <h2 className="card-title">
              All Applications ({applications.length})
            </h2>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Company & Role</th>
                  <th>Type</th>
                  <th>Location</th>
                  <th>Applied Date</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app._id}>
                    <td>
                      <Link to={`/applications/${app._id}`} className="table-company">
                        {app.companyName}
                      </Link>
                      <div className="table-sub">{app.jobRole}</div>
                    </td>
                    <td>{app.jobType}</td>
                    <td>{app.location || '—'}</td>
                    <td>{formatDate(app.applicationDate)}</td>
                    <td>
                      <StatusBadge status={app.status} />
                    </td>
                    <td>
                      <div className="table-actions">
                        <Link
                          to={`/applications/${app._id}`}
                          className="btn-icon"
                          title="View Details"
                          aria-label={`View details for ${app.companyName}`}
                        >
                          <Eye size={16} />
                        </Link>
                        <Link
                          to={`/applications/${app._id}/edit`}
                          className="btn-icon"
                          title="Edit"
                          aria-label={`Edit ${app.companyName}`}
                        >
                          <Pencil size={16} />
                        </Link>
                        <button
                          type="button"
                          className="btn-icon danger"
                          title="Delete"
                          aria-label={`Delete ${app.companyName}`}
                          onClick={() => setDeleteTarget(app)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Application"
        message={
          deleteTarget
            ? `Are you sure you want to delete your ${deleteTarget.jobRole} application at ${deleteTarget.companyName}? This action cannot be undone.`
            : ''
        }
        isProcessing={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !isDeleting && setDeleteTarget(null)}
      />
    </div>
  );
}

export default ApplicationList;
