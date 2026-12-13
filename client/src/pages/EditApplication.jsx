import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import ApplicationForm from '../components/ApplicationForm';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  extractApplicationItem,
  getApplicationById,
  getErrorMessage,
  isRequestCanceled,
  updateApplication,
} from '../services/api';

function EditApplicationView({ id, notify }) {
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    const loadApplication = async () => {
      try {
        const result = await getApplicationById(id, { signal: controller.signal });
        const item = extractApplicationItem(result);
        setApplication(item);
        setError('');
        setLoading(false);
      } catch (err) {
        if (isRequestCanceled(err)) return;
        setError(getErrorMessage(err, 'Unable to load application for editing.'));
        setLoading(false);
      }
    };

    loadApplication();
    return () => {
      controller.abort();
    };
  }, [id]);

  const handleUpdate = async (payload) => {
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setIsSubmitting(true);
    try {
      await updateApplication(id, payload);
      notify('success', `Updated application for ${payload.companyName}.`);
      navigate(`/applications/${id}`);
    } catch (err) {
      notify('error', getErrorMessage(err, 'Failed to update application.'));
      isSubmittingRef.current = false;
      setIsSubmitting(false);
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
        <h2 className="state-title">Application not found</h2>
        <p className="state-desc">{error || 'This application record does not exist.'}</p>
        <Link to="/applications" className="btn btn-primary">
          Back to Applications
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '16px' }}>
        <Link to={`/applications/${id}`} className="btn btn-secondary">
          <ArrowLeft size={16} />
          <span>Back to Details</span>
        </Link>
      </div>

      <ApplicationForm
        key={application._id}
        initialData={application}
        onSubmit={handleUpdate}
        isSubmitting={isSubmitting}
        submitLabel="Update Application"
        cancelTo={`/applications/${id}`}
      />
    </div>
  );
}

function EditApplication({ notify }) {
  const { id } = useParams();
  return <EditApplicationView key={id} id={id} notify={notify} />;
}

export default EditApplication;
