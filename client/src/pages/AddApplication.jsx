import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import ApplicationForm from '../components/ApplicationForm';
import { createApplication, getErrorMessage } from '../services/api';

function AddApplication({ notify }) {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);

  const handleCreate = async (payload) => {
    if (isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setIsSubmitting(true);
    try {
      await createApplication(payload);
      notify('success', `Added application for ${payload.companyName}.`);
      navigate('/applications');
    } catch (err) {
      notify('error', getErrorMessage(err, 'Failed to add application.'));
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '16px' }}>
        <Link to="/applications" className="btn btn-secondary">
          <ArrowLeft size={16} />
          <span>Back to Applications</span>
        </Link>
      </div>

      <ApplicationForm
        onSubmit={handleCreate}
        isSubmitting={isSubmitting}
        submitLabel="Create Application"
        cancelTo="/applications"
      />
    </div>
  );
}

export default AddApplication;
