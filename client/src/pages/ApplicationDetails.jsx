import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ExternalLink, Pencil, Trash2 } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import ConfirmModal from '../components/ConfirmModal';
import {
  deleteApplication,
  extractApplicationItem,
  getApplicationById,
  getErrorMessage,
  isRequestCanceled,
} from '../services/api';
import { formatDate } from '../services/constants';

function ApplicationDetailsView({ id, notify }) {
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const isDeletingRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    const loadDetails = async () => {
      try {
        const result = await getApplicationById(id, { signal: controller.signal });
        const item = extractApplicationItem(result);
        setApplication(item);
        setError('');
        setLoading(false);
      } catch (err) {
        if (isRequestCanceled(err)) return;
        setError(getErrorMessage(err, 'Failed to load application details.'));
        setLoading(false);
      }
    };

    loadDetails();
    return () => {
      controller.abort();
    };
  }, [id]);

  const handleDelete = async () => {
    if (!application || isDeletingRef.current) return;
    isDeletingRef.current = true;
    setIsDeleting(true);
    try {
      await deleteApplication(application._id);
      notify('success', `Deleted application for ${application.companyName}.`);
      navigate('/applications');
    } catch (err) {
      notify('error', getErrorMessage(err, 'Failed to delete application.'));
      isDeletingRef.current = false;
      setIsDeleting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading application details..." />;
  }

  if (error || !application) {
    return (
      <div className="card state-box">
        <div className="state-icon" style={{ backgroundColor: '#fef2f2', color: '#dc2626' }}>
          <AlertCircle size={22} />
        </div>
        <h2 className="state-title">Unable to display application</h2>
        <p className="state-desc">{error || 'Application record was not found.'}</p>
        <Link to="/applications" className="btn btn-primary">
          Back to Applications
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="details-header">
        <div>
          <Link to="/applications" className="btn btn-secondary" style={{ marginBottom: '14px' }}>
            <ArrowLeft size={16} />
            <span>Back to Applications</span>
          </Link>
          <h2 className="details-title">{application.companyName}</h2>
          <p className="details-role">{application.jobRole}</p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Link to={`/applications/${application._id}/edit`} className="btn btn-secondary">
            <Pencil size={15} />
            <span>Edit</span>
          </Link>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => setShowDeleteModal(true)}
          >
            <Trash2 size={15} />
            <span>Delete</span>
          </button>
        </div>
      </div>

      <div className="card">
        <div className="details-meta-grid">
          <div>
            <div className="meta-item-label">Status</div>
            <div className="meta-item-value">
              <StatusBadge status={application.status} />
            </div>
          </div>
          <div>
            <div className="meta-item-label">Job Type</div>
            <div className="meta-item-value">{application.jobType}</div>
          </div>
          <div>
            <div className="meta-item-label">Application Date</div>
            <div className="meta-item-value">{formatDate(application.applicationDate)}</div>
          </div>
          <div>
            <div className="meta-item-label">Location</div>
            <div className="meta-item-value">{application.location || 'Not specified'}</div>
          </div>
        </div>

        <div className="card-body">
          <div className="details-section">
            <h3 className="details-section-title">Application Link</h3>
            {application.applicationLink ? (
              <a
                href={application.applicationLink}
                target="_blank"
                rel="noopener noreferrer"
                className="external-link"
              >
                <span>{application.applicationLink}</span>
                <ExternalLink size={15} />
              </a>
            ) : (
              <p className="recent-item-meta">No application link provided.</p>
            )}
          </div>

          <div className="details-section">
            <h3 className="details-section-title">Job Description</h3>
            <p className="details-text-box">
              {application.description || 'No job description added.'}
            </p>
          </div>

          <div className="details-section">
            <h3 className="details-section-title">Personal Notes</h3>
            <p className="details-text-box">{application.notes || 'No notes added.'}</p>
          </div>

          <div
            className="recent-item-meta"
            style={{ paddingTop: '8px', borderTop: '1px solid var(--border-color)' }}
          >
            Created: {formatDate(application.createdAt, { utc: false })} • Last updated:{' '}
            {formatDate(application.updatedAt, { utc: false })}
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={showDeleteModal}
        title="Delete Application"
        message={`Are you sure you want to delete your ${application.jobRole} application at ${application.companyName}? This action cannot be undone.`}
        isProcessing={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => !isDeleting && setShowDeleteModal(false)}
      />
    </div>
  );
}

function ApplicationDetails({ notify }) {
  const { id } = useParams();
  return <ApplicationDetailsView key={id} id={id} notify={notify} />;
}

export default ApplicationDetails;
